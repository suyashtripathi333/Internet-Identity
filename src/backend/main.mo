import Text "mo:core/Text";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Outcall "http-outcalls/outcall";

actor {

  // --- Types ---

  public type AnalysisStatus = { #pending; #processing; #completed; #failed };

  public type AnalysisResults = {
    bugs : Text;
    improvements : Text;
    complexity : Text;
    summary : Text;
  };

  public type AnalysisRecord = {
    id : Text;
    repoUrl : Text;
    repoName : Text;
    status : AnalysisStatus;
    createdAt : Int;
    completedAt : ?Int;
    results : ?AnalysisResults;
    errorMessage : ?Text;
    userId : Principal;
  };

  type Res<T, E> = { #ok : T; #err : E };

  // --- Stable storage ---

  var nextId : Nat = 0;
  var geminiApiKey : Text = "";
  var githubToken : Text = "";
  var adminPrincipal : ?Principal = null;
  var allRecords : [AnalysisRecord] = [];

  // --- Helpers ---

  func genId() : Text {
    nextId += 1;
    Time.now().toText() # "-" # nextId.toText();
  };

  func parseRepoName(url : Text) : Text {
    let parts = url.split(#char '/').toArray();
    let n = parts.size();
    if (n >= 5) { parts[3] # "/" # parts[4] }
    else if (n >= 2) { parts[n - 2] # "/" # parts[n - 1] }
    else { url };
  };

  func isAdmin(caller : Principal) : Bool {
    switch (adminPrincipal) {
      case (?a) { a == caller };
      case null { false };
    };
  };

  func upsertRecord(rec : AnalysisRecord) {
    let existing = allRecords.filter(func(r : AnalysisRecord) : Bool { r.id != rec.id });
    allRecords := existing.concat([rec]);
  };

  func getRecordById(id : Text) : ?AnalysisRecord {
    allRecords.find(func(r : AnalysisRecord) : Bool { r.id == id });
  };

  // --- Admin setup ---

  public shared ({ caller }) func setAdmin(p : Principal) : async () {
    switch (adminPrincipal) {
      case null { adminPrincipal := ?p };
      case (?_) { if (isAdmin(caller)) { adminPrincipal := ?p } };
    };
  };

  public shared ({ caller }) func setGeminiApiKey(key : Text) : async () {
    if (isAdmin(caller)) { geminiApiKey := key };
  };

  public shared ({ caller }) func setGithubToken(token : Text) : async () {
    if (isAdmin(caller)) { githubToken := token };
  };

  public query func getAdminPrincipal() : async ?Principal {
    adminPrincipal;
  };

  // --- Transform (required for HTTP outcalls) ---

  public query func transform(input : Outcall.TransformationInput) : async Outcall.TransformationOutput {
    Outcall.transform(input);
  };

  // --- Core API ---

  public shared ({ caller }) func submitAnalysis(repoUrl : Text) : async Res<Text, Text> {
    let trimmed = repoUrl.trim(#char ' ');
    if (trimmed.size() == 0) {
      return #err("Repository URL is required");
    };
    let id = genId();
    let repoName = parseRepoName(trimmed);
    let rec : AnalysisRecord = {
      id;
      repoUrl = trimmed;
      repoName;
      status = #pending;
      createdAt = Time.now();
      completedAt = null;
      results = null;
      errorMessage = null;
      userId = caller;
    };
    upsertRecord(rec);
    ignore processAnalysis(id, trimmed);
    #ok(id);
  };

  public shared query ({ caller }) func getHistory() : async [AnalysisRecord] {
    let userRecords = allRecords.filter(func(r : AnalysisRecord) : Bool {
      r.userId == caller
    });
    userRecords.sort(func(a : AnalysisRecord, b : AnalysisRecord) : Order.Order {
      if (a.createdAt > b.createdAt) { #less }
      else if (a.createdAt < b.createdAt) { #greater }
      else { #equal };
    });
  };

  public shared query ({ caller }) func getAnalysis(id : Text) : async Res<AnalysisRecord, Text> {
    switch (getRecordById(id)) {
      case null { #err("Analysis not found") };
      case (?rec) {
        if (rec.userId == caller) { #ok(rec) }
        else { #err("Not authorized") };
      };
    };
  };

  public shared ({ caller }) func deleteAnalysis(id : Text) : async Res<(), Text> {
    switch (getRecordById(id)) {
      case null { #err("Analysis not found") };
      case (?rec) {
        if (rec.userId != caller) {
          return #err("Not authorized");
        };
        allRecords := allRecords.filter(func(r : AnalysisRecord) : Bool { r.id != id });
        #ok(());
      };
    };
  };

  // --- Processing pipeline ---

  func processAnalysis(id : Text, repoUrl : Text) : async () {
    switch (getRecordById(id)) {
      case null { return };
      case (?rec) { upsertRecord({ rec with status = #processing }) };
    };

    try {
      let parts = repoUrl.split(#char '/').toArray();
      let n = parts.size();
      if (n < 5) {
        markFailed(id, "Invalid GitHub URL. Use: https://github.com/owner/repo");
        return;
      };
      let owner = parts[3];
      let repo = parts[4].trim(#char '/');

      // Fetch file tree
      let treeUrl = "https://api.github.com/repos/" # owner # "/" # repo # "/git/trees/HEAD?recursive=1";
      let treeHeaders : [Outcall.Header] = if (githubToken != "") {
        [{ name = "Authorization"; value = "token " # githubToken }, { name = "Accept"; value = "application/vnd.github.v3+json" }]
      } else {
        [{ name = "Accept"; value = "application/vnd.github.v3+json" }]
      };
      let treeResponse = await Outcall.httpGetRequest(treeUrl, treeHeaders, transform);

      let filePaths = extractPaths(treeResponse);
      let codeExts = ["js", "ts", "tsx", "jsx", "py", "go", "rs", "java", "c", "cpp", "cs"];
      let codeFiles = filePaths.filter(func(p : Text) : Bool {
        let ext = fileExt(p);
        codeExts.any(func(e : Text) : Bool { e == ext });
      });
      let selectedFiles = codeFiles.vals().take(10).toArray();

      // Fetch file contents
      var combinedCode = "";
      for (path in selectedFiles.vals()) {
        let rawUrl = "https://raw.githubusercontent.com/" # owner # "/" # repo # "/HEAD/" # path;
        try {
          let content = await Outcall.httpGetRequest(rawUrl, [], transform);
          let limited = Text.fromIter(content.chars().take(3000));
          combinedCode := combinedCode # "\n\n=== " # path # " ===\n" # limited;
        } catch (_) {};
      };

      if (combinedCode.size() == 0) {
        combinedCode := "No code files found.";
      };

      if (geminiApiKey == "") {
        markFailed(id, "AI service not configured. Admin must set the Gemini API key.");
        return;
      };

      let prompt = "You are a senior code reviewer. Analyze the code from GitHub repo '" # owner # "/" # repo # "'.\n\nReturn ONLY a valid JSON object:\n{\"bugs\":[{\"file\":\"\",\"line\":\"\",\"description\":\"\",\"severity\":\"\"}],\"improvements\":[{\"file\":\"\",\"description\":\"\",\"priority\":\"\"}],\"complexity\":{\"score\":5,\"breakdown\":\"\",\"hotspots\":[]},\"summary\":\"\"}\n\nFill in with real analysis. Severity/priority: high, medium, or low.\n\nCode:\n" # combinedCode;

      let geminiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" # geminiApiKey;
      let escapedPrompt = escapeForJson(prompt);
      let requestBody = "{\"contents\":[{\"parts\":[{\"text\":\"" # escapedPrompt # "\"}]}],\"generationConfig\":{\"responseMimeType\":\"application/json\"}}";
      let geminiHeaders : [Outcall.Header] = [{ name = "Content-Type"; value = "application/json" }];
      let geminiResponse = await Outcall.httpPostRequest(geminiUrl, geminiHeaders, requestBody, transform);

      let analysisJson = extractTextFromGemini(geminiResponse);
      let bugs = extractArrayField(analysisJson, "bugs");
      let improvements = extractArrayField(analysisJson, "improvements");
      let complexity = extractObjectField(analysisJson, "complexity");
      let summary = extractStringField(analysisJson, "summary");

      let results : AnalysisResults = { bugs; improvements; complexity; summary };
      switch (getRecordById(id)) {
        case null {};
        case (?rec) {
          upsertRecord({
            rec with
            status = #completed;
            completedAt = ?Time.now();
            results = ?results;
          });
        };
      };
    } catch (_) {
      markFailed(id, "Analysis failed. Check the repository URL and try again.");
    };
  };

  func markFailed(id : Text, msg : Text) {
    switch (getRecordById(id)) {
      case null {};
      case (?rec) {
        upsertRecord({
          rec with
          status = #failed;
          completedAt = ?Time.now();
          errorMessage = ?msg;
        });
      };
    };
  };

  // --- Text helpers ---

  func fileExt(path : Text) : Text {
    let parts = path.split(#char '.').toArray();
    let n = parts.size();
    if (n >= 2) { parts[n - 1] } else { "" };
  };

  func indexOfText(haystack : Text, needle : Text) : Int {
    let hs = haystack.chars().toArray();
    let ns = needle.chars().toArray();
    let hLen = hs.size();
    let nLen = ns.size();
    if (nLen == 0) { return 0 };
    if (hLen < nLen) { return -1 };
    var i = 0;
    label search while (i + nLen <= hLen) {
      var j = 0;
      var match = true;
      while (j < nLen) {
        if (hs[i + j] != ns[j]) { match := false };
        j += 1;
      };
      if (match) { return i };
      i += 1;
    };
    -1;
  };

  func splitOnce(text : Text, needle : Text) : ?(Text, Text) {
    let pos = indexOfText(text, needle);
    if (pos < 0) { return null };
    let p = Int.abs(pos);
    let nLen = needle.size();
    let chars = text.chars().toArray();
    let before = Text.fromIter(chars.sliceToArray(0, p).vals());
    let after = Text.fromIter(chars.sliceToArray(p + nLen, chars.size()).vals());
    ?(before, after);
  };

  func extractPaths(json : Text) : [Text] {
    var paths : [Text] = [];
    var remaining = json;
    let marker = "\"path\":\"";
    var cont = true;
    while (cont) {
      switch (splitOnce(remaining, marker)) {
        case null { cont := false };
        case (?(_, after)) {
          switch (splitOnce(after, "\"")) {
            case null { cont := false };
            case (?(path, rest)) {
              paths := paths.concat([path]);
              remaining := rest;
            };
          };
        };
      };
    };
    paths;
  };

  func extractTextFromGemini(response : Text) : Text {
    let markers = ["\"text\": \"", "\"text\":\""];
    for (marker in markers.vals()) {
      switch (splitOnce(response, marker)) {
        case null {};
        case (?(_, after)) {
          switch (splitOnce(after, "\"}]")) {
            case null { return after };
            case (?(content, _)) { return unescapeJson(content) };
          };
        };
      };
    };
    response;
  };

  func extractArrayField(json : Text, field : Text) : Text {
    let marker = "\"" # field # "\"";
    switch (splitOnce(json, marker)) {
      case null { "[]" };
      case (?(_, after)) {
        switch (splitOnce(after, "[")) {
          case null { "[]" };
          case (?(_, fromBracket)) {
            extractBalanced("[" # fromBracket, '[', ']');
          };
        };
      };
    };
  };

  func extractObjectField(json : Text, field : Text) : Text {
    let marker = "\"" # field # "\"";
    switch (splitOnce(json, marker)) {
      case null { "{}" };
      case (?(_, after)) {
        switch (splitOnce(after, "{")) {
          case null { "{}" };
          case (?(_, fromBrace)) {
            extractBalanced("{" # fromBrace, '{', '}');
          };
        };
      };
    };
  };

  func extractStringField(json : Text, field : Text) : Text {
    let marker = "\"" # field # "\": \"";
    let marker2 = "\"" # field # "\":\"";
    let found = switch (splitOnce(json, marker)) {
      case null { splitOnce(json, marker2) };
      case (?r) { ?r };
    };
    switch (found) {
      case null { "" };
      case (?(_, after)) {
        switch (splitOnce(after, "\"")) {
          case null { after };
          case (?(content, _)) { unescapeJson(content) };
        };
      };
    };
  };

  func extractBalanced(text : Text, openChar : Char, closeChar : Char) : Text {
    var depth = 0;
    var result = "";
    var started = false;
    var inStr = false;
    var prevBS = false;
    let dq : Char = '\u{22}';
    for (c in text.chars()) {
      if (not started) {
        if (c == openChar) {
          started := true;
          depth := 1;
          result := Text.fromChar(c);
        };
      } else {
        result := result # Text.fromChar(c);
        if (prevBS) {
          prevBS := false;
        } else if (c == '\\') {
          prevBS := true;
        } else if (c == dq) {
          inStr := not inStr;
        } else if (not inStr) {
          if (c == openChar) { depth += 1 }
          else if (c == closeChar) {
            depth -= 1;
            if (depth == 0) { return result };
          };
        };
      };
    };
    result;
  };

  func escapeForJson(text : Text) : Text {
    var result = "";
    let dq : Char = '\u{22}';
    for (c in text.chars()) {
      if (c == dq) { result := result # "\\\"" }
      else if (c == '\\') { result := result # "\\\\" }
      else if (c == '\n') { result := result # "\\n" }
      else if (c == '\r') { result := result # "\\r" }
      else if (c == '\t') { result := result # "\\t" }
      else { result := result # Text.fromChar(c) };
    };
    result;
  };

  func unescapeJson(text : Text) : Text {
    var result = "";
    var it = text.chars();
    var cont = true;
    while (cont) {
      switch (it.next()) {
        case null { cont := false };
        case (?c) {
          if (c == '\\') {
            switch (it.next()) {
              case null { cont := false };
              case (?'n') { result := result # "\n" };
              case (?'r') { result := result # "\r" };
              case (?'t') { result := result # "\t" };
              case (?next) { result := result # Text.fromChar(next) };
            };
          } else {
            result := result # Text.fromChar(c);
          };
        };
      };
    };
    result;
  };
};
