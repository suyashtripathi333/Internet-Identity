import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  GitBranch,
  Lightbulb,
  Loader2,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import type { AnalysisRecord, AnalysisStatus } from "../backend.d";
import { useGetAnalysis } from "../hooks/useQueries";

interface Props {
  analysisId: string;
  onBack: () => void;
}

function getStatusConfig(status: AnalysisStatus) {
  if ("pending" in status)
    return {
      label: "Pending",
      color: "text-yellow-400",
      bg: "bg-yellow-400/10 border-yellow-400/30",
      icon: Clock,
    };
  if ("processing" in status)
    return {
      label: "Processing",
      color: "text-blue-400",
      bg: "bg-blue-400/10 border-blue-400/30",
      icon: Loader2,
    };
  if ("completed" in status)
    return {
      label: "Completed",
      color: "text-green-400",
      bg: "bg-green-400/10 border-green-400/30",
      icon: CheckCircle2,
    };
  return {
    label: "Failed",
    color: "text-red-400",
    bg: "bg-red-400/10 border-red-400/30",
    icon: XCircle,
  };
}

function formatDate(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function severityConfig(severity: string) {
  if (severity === "high")
    return "text-red-400 bg-red-400/10 border-red-400/30";
  if (severity === "medium")
    return "text-orange-400 bg-orange-400/10 border-orange-400/30";
  return "text-yellow-400 bg-yellow-400/10 border-yellow-400/30";
}

function priorityConfig(priority: string) {
  if (priority === "high")
    return "text-red-400 bg-red-400/10 border-red-400/30";
  if (priority === "medium")
    return "text-orange-400 bg-orange-400/10 border-orange-400/30";
  return "text-blue-400 bg-blue-400/10 border-blue-400/30";
}

interface BugItem {
  file: string;
  line: number;
  description: string;
  severity: string;
}

interface ImprovementItem {
  file: string;
  description: string;
  priority: string;
}

interface ComplexityData {
  score: number;
  breakdown: string;
  hotspots: string[];
}

function BugsTab({ bugsJson }: { bugsJson: string }) {
  let bugs: BugItem[] = [];
  try {
    bugs = JSON.parse(bugsJson);
  } catch {
    bugs = [];
  }

  if (bugs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <div className="w-12 h-12 rounded-full bg-green-400/10 border border-green-400/30 flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6 text-green-400" />
        </div>
        <p className="text-green-400 font-semibold">No bugs detected</p>
        <p className="text-sm text-muted-foreground">
          Your codebase looks clean!
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-border/40 hover:bg-transparent">
          <TableHead className="text-muted-foreground font-mono text-xs">
            File
          </TableHead>
          <TableHead className="text-muted-foreground font-mono text-xs">
            Line
          </TableHead>
          <TableHead className="text-muted-foreground font-mono text-xs">
            Description
          </TableHead>
          <TableHead className="text-muted-foreground font-mono text-xs">
            Severity
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {bugs.map((bug, i) => (
          <TableRow
            key={`${bug.file}-${bug.line}-${i}`}
            className="border-border/40 hover:bg-secondary/30"
            data-ocid={`bugs.row.${i + 1}`}
          >
            <TableCell className="font-mono text-xs text-muted-foreground max-w-[160px] truncate">
              {bug.file}
            </TableCell>
            <TableCell className="font-mono text-xs text-muted-foreground">
              {bug.line}
            </TableCell>
            <TableCell className="text-sm max-w-xs">
              {bug.description}
            </TableCell>
            <TableCell>
              <Badge
                variant="outline"
                className={`text-xs font-mono border capitalize ${severityConfig(bug.severity)}`}
              >
                {bug.severity}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function ImprovementsTab({ improvementsJson }: { improvementsJson: string }) {
  let improvements: ImprovementItem[] = [];
  try {
    improvements = JSON.parse(improvementsJson);
  } catch {
    improvements = [];
  }

  if (improvements.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <div className="w-12 h-12 rounded-full bg-green-400/10 border border-green-400/30 flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6 text-green-400" />
        </div>
        <p className="text-green-400 font-semibold">
          No improvements suggested
        </p>
        <p className="text-sm text-muted-foreground">
          Your code follows best practices.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {improvements.map((item, i) => (
        <div
          key={`${item.file}-${i}`}
          className="p-4 rounded-lg bg-secondary/30 border border-border/40 hover:border-primary/30 transition-colors"
          data-ocid={`improvements.item.${i + 1}`}
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <span className="font-mono text-xs text-muted-foreground truncate">
              {item.file}
            </span>
            <Badge
              variant="outline"
              className={`text-xs font-mono border capitalize shrink-0 ${priorityConfig(item.priority)}`}
            >
              {item.priority}
            </Badge>
          </div>
          <p className="text-sm text-foreground">{item.description}</p>
        </div>
      ))}
    </div>
  );
}

function ComplexityTab({ complexityJson }: { complexityJson: string }) {
  let data: ComplexityData = { score: 0, breakdown: "", hotspots: [] };
  try {
    data = JSON.parse(complexityJson);
  } catch {
    data = {
      score: 0,
      breakdown: complexityJson || "No data available",
      hotspots: [],
    };
  }

  const score = Math.min(10, Math.max(0, Number(data.score) || 0));
  const scoreColor =
    score <= 3
      ? "text-green-400"
      : score <= 6
        ? "text-yellow-400"
        : "text-red-400";
  const barColor =
    score <= 3 ? "bg-green-400" : score <= 6 ? "bg-yellow-400" : "bg-red-400";

  return (
    <div className="space-y-6">
      {/* Score */}
      <div className="p-6 rounded-xl bg-secondary/30 border border-border/40">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-muted-foreground">
            Complexity Score
          </span>
          <span className={`text-4xl font-display font-bold ${scoreColor}`}>
            {score}
            <span className="text-lg text-muted-foreground">/10</span>
          </span>
        </div>
        <div className="relative h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${barColor}`}
            style={{ width: `${score * 10}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-muted-foreground font-mono">
          <span>Simple</span>
          <span>Moderate</span>
          <span>Complex</span>
        </div>
      </div>

      {/* Breakdown */}
      {data.breakdown && (
        <div className="p-4 rounded-lg bg-secondary/30 border border-border/40">
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">
            Breakdown
          </h4>
          <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
            {data.breakdown}
          </p>
        </div>
      )}

      {/* Hotspots */}
      {data.hotspots && data.hotspots.length > 0 && (
        <div>
          <h4 className="text-sm font-medium mb-3 text-muted-foreground">
            Hotspots
          </h4>
          <div className="space-y-2">
            {data.hotspots.map((spot, i) => (
              <div
                key={spot}
                className="flex items-center gap-3 p-3 rounded-lg bg-secondary/20 border border-border/30"
                data-ocid={`complexity.item.${i + 1}`}
              >
                <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0" />
                <span className="font-mono text-xs">{spot}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryTab({ summary }: { summary: string }) {
  return (
    <div className="prose prose-invert max-w-none">
      <div className="p-6 rounded-xl bg-secondary/30 border border-border/40">
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap m-0">
          {summary || "No summary available."}
        </p>
      </div>
    </div>
  );
}

function AnalysisLoading({ status }: { status: AnalysisStatus }) {
  const isProcessing = "processing" in status;
  return (
    <div
      className="flex flex-col items-center justify-center py-24 gap-6"
      data-ocid="analysis.loading_state"
    >
      <div className="relative">
        <div className="w-16 h-16 rounded-full border-2 border-primary/20" />
        <div className="w-16 h-16 rounded-full border-2 border-primary border-t-transparent animate-spin absolute inset-0" />
        <GitBranch className="w-6 h-6 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-lg mb-2">
          {isProcessing
            ? "Analyzing your codebase..."
            : "Queued for analysis..."}
        </h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          {isProcessing
            ? "AI is scanning your repository for bugs, improvements, and complexity metrics."
            : "Your analysis is queued and will start shortly."}
        </p>
      </div>
      <div className="flex gap-1">
        {([0, 1, 2] as const).map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-primary"
            style={{ animation: `pulse 1.5s ease-in-out ${i * 0.2}s infinite` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function AnalysisDetailPage({ analysisId, onBack }: Props) {
  const { data: analysis, isLoading, error } = useGetAnalysis(analysisId);

  const renderContent = (rec: AnalysisRecord) => {
    const status = getStatusConfig(rec.status);
    const StatusIcon = status.icon;
    const isActive = "pending" in rec.status || "processing" in rec.status;
    const isCompleted = "completed" in rec.status;
    const isFailed = "failed" in rec.status;
    const results = rec.results.__kind__ === "Some" ? rec.results.value : null;
    const errorMsg =
      rec.errorMessage.__kind__ === "Some" ? rec.errorMessage.value : null;

    return (
      <>
        {/* Header */}
        <div className="glass rounded-2xl p-6 mb-6 border-primary/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0">
                <GitBranch className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <h1 className="font-display font-bold text-xl truncate">
                  {rec.repoName || rec.repoUrl}
                </h1>
                <a
                  href={rec.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 font-mono truncate"
                >
                  {rec.repoUrl}
                  <ExternalLink className="w-3 h-3 inline shrink-0" />
                </a>
              </div>
            </div>
            <Badge
              variant="outline"
              className={`shrink-0 font-mono text-xs border ${status.color} ${status.bg}`}
            >
              <StatusIcon
                className={`w-3 h-3 mr-1 ${isActive ? "animate-spin" : ""}`}
              />
              {status.label}
            </Badge>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground font-mono">
            <span>Created: {formatDate(rec.createdAt)}</span>
            {rec.completedAt.__kind__ === "Some" && (
              <span>Completed: {formatDate(rec.completedAt.value)}</span>
            )}
          </div>
        </div>

        {/* Content */}
        {isActive && <AnalysisLoading status={rec.status} />}

        {isFailed && (
          <div
            className="flex flex-col items-center justify-center py-16 gap-4"
            data-ocid="analysis.error_state"
          >
            <div className="w-12 h-12 rounded-full bg-destructive/10 border border-destructive/30 flex items-center justify-center">
              <XCircle className="w-6 h-6 text-destructive" />
            </div>
            <div className="text-center">
              <h3 className="font-semibold text-lg mb-2">Analysis Failed</h3>
              {errorMsg && (
                <p className="text-sm text-muted-foreground font-mono max-w-md">
                  {errorMsg}
                </p>
              )}
            </div>
          </div>
        )}

        {isCompleted && results && (
          <Tabs
            defaultValue="bugs"
            className="w-full"
            data-ocid="analysis.panel"
          >
            <TabsList className="bg-secondary/50 border border-border/40 mb-6 h-auto p-1 flex-wrap">
              <TabsTrigger
                value="bugs"
                className="gap-2 font-mono text-xs"
                data-ocid="analysis.tab"
              >
                <FileText className="w-3.5 h-3.5" />
                Bugs
              </TabsTrigger>
              <TabsTrigger
                value="improvements"
                className="gap-2 font-mono text-xs"
                data-ocid="analysis.tab"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Improvements
              </TabsTrigger>
              <TabsTrigger
                value="complexity"
                className="gap-2 font-mono text-xs"
                data-ocid="analysis.tab"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Complexity
              </TabsTrigger>
              <TabsTrigger
                value="summary"
                className="gap-2 font-mono text-xs"
                data-ocid="analysis.tab"
              >
                <FileText className="w-3.5 h-3.5" />
                Summary
              </TabsTrigger>
            </TabsList>

            <TabsContent value="bugs" className="glass rounded-xl p-6">
              <BugsTab bugsJson={results.bugs} />
            </TabsContent>
            <TabsContent value="improvements" className="glass rounded-xl p-6">
              <ImprovementsTab improvementsJson={results.improvements} />
            </TabsContent>
            <TabsContent value="complexity" className="glass rounded-xl p-6">
              <ComplexityTab complexityJson={results.complexity} />
            </TabsContent>
            <TabsContent value="summary" className="glass rounded-xl p-6">
              <SummaryTab summary={results.summary} />
            </TabsContent>
          </Tabs>
        )}
      </>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/90 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="text-muted-foreground hover:text-foreground gap-2"
            data-ocid="analysis.back.button"
          >
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </Button>
          <div className="h-4 w-px bg-border/60" />
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary/20 border border-primary/40 flex items-center justify-center">
              <GitBranch className="w-3 h-3 text-primary" />
            </div>
            <span className="font-display font-bold">CodeScan AI</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {isLoading ? (
          <div data-ocid="analysis.loading_state">
            <Skeleton className="h-32 w-full rounded-2xl bg-muted mb-6" />
            <Skeleton className="h-12 w-full rounded-xl bg-muted mb-4" />
            <Skeleton className="h-64 w-full rounded-xl bg-muted" />
          </div>
        ) : error ? (
          <div
            className="flex flex-col items-center justify-center py-20 gap-4"
            data-ocid="analysis.error_state"
          >
            <XCircle className="w-10 h-10 text-destructive" />
            <p className="text-destructive">
              {error instanceof Error
                ? error.message
                : "Failed to load analysis"}
            </p>
            <Button
              variant="outline"
              onClick={onBack}
              data-ocid="analysis.back.button"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </Button>
          </div>
        ) : analysis ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {renderContent(analysis)}
          </motion.div>
        ) : null}
      </main>

      <footer className="border-t border-border/40 py-6 mt-20">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
