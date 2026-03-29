import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Principal } from "@dfinity/principal";
import {
  ArrowLeft,
  CheckCircle2,
  GitBranch,
  Github,
  Key,
  Loader2,
  Shield,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { backendInterface as BackendAPI } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface AdminPageProps {
  onBack: () => void;
}

export default function AdminPage({ onBack }: AdminPageProps) {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();

  const [adminPrincipal, setAdminPrincipal] = useState(
    identity?.getPrincipal().toString() ?? "",
  );
  const [geminiKey, setGeminiKey] = useState("");
  const [githubToken, setGithubToken] = useState("");

  const [settingAdmin, setSettingAdmin] = useState(false);
  const [settingGemini, setSettingGemini] = useState(false);
  const [settingGithub, setSettingGithub] = useState(false);

  const typedActor = actor as unknown as BackendAPI | null;

  const handleSetAdmin = async () => {
    if (!typedActor || !adminPrincipal.trim()) return;
    setSettingAdmin(true);
    try {
      const principal = Principal.fromText(adminPrincipal.trim());
      await typedActor.setAdmin(principal);
      toast.success("Admin principal set successfully");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to set admin principal",
      );
    } finally {
      setSettingAdmin(false);
    }
  };

  const handleSetGeminiKey = async () => {
    if (!typedActor || !geminiKey.trim()) return;
    setSettingGemini(true);
    try {
      await typedActor.setGeminiApiKey(geminiKey.trim());
      toast.success("Gemini API key saved");
      setGeminiKey("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save Gemini API key",
      );
    } finally {
      setSettingGemini(false);
    }
  };

  const handleSetGithubToken = async () => {
    if (!typedActor || !githubToken.trim()) return;
    setSettingGithub(true);
    try {
      await typedActor.setGithubToken(githubToken.trim());
      toast.success("GitHub token saved");
      setGithubToken("");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save GitHub token",
      );
    } finally {
      setSettingGithub(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/90 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-6 h-16 flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="text-muted-foreground hover:text-foreground gap-2"
            data-ocid="admin.back.button"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div className="h-4 w-px bg-border/60" />
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary/20 border border-primary/40 flex items-center justify-center">
              <GitBranch className="w-3 h-3 text-primary" />
            </div>
            <span className="font-display font-bold">CodeScan AI</span>
            <span className="text-xs text-muted-foreground font-mono bg-secondary/50 px-2 py-0.5 rounded border border-border/60 ml-1">
              Admin
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-6"
        >
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold mb-2">
              Admin Panel
            </h1>
            <p className="text-muted-foreground">
              Configure the CodeScan AI platform settings. These settings are
              stored on-chain and require the deployer principal.
            </p>
          </div>

          {/* Set Admin */}
          <Card className="glass border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Shield className="w-5 h-5 text-primary" />
                Set Admin Principal
              </CardTitle>
              <CardDescription>
                Set the administrator principal ID. Only the deployer can call
                this initially.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="admin-principal"
                  className="font-mono text-xs text-muted-foreground"
                >
                  Principal ID
                </Label>
                <Input
                  id="admin-principal"
                  value={adminPrincipal}
                  onChange={(e) => setAdminPrincipal(e.target.value)}
                  placeholder="xxxxx-xxxxx-xxxxx-xxxxx-xxx"
                  className="font-mono text-sm bg-input border-border/60"
                  data-ocid="admin.principal.input"
                />
                {identity && (
                  <p className="text-xs text-muted-foreground">
                    Your principal:{" "}
                    <button
                      type="button"
                      className="font-mono text-primary hover:underline"
                      onClick={() =>
                        setAdminPrincipal(identity.getPrincipal().toString())
                      }
                    >
                      {identity.getPrincipal().toString()}
                    </button>
                  </p>
                )}
              </div>
              <Button
                onClick={handleSetAdmin}
                disabled={settingAdmin || !adminPrincipal.trim()}
                className="bg-primary text-primary-foreground hover:bg-primary/90 glow-purple"
                data-ocid="admin.principal.submit_button"
              >
                {settingAdmin ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Setting...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Set Admin
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Gemini API Key */}
          <Card className="glass border-yellow-400/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Key className="w-5 h-5 text-yellow-400" />
                Gemini API Key
              </CardTitle>
              <CardDescription>
                Set your Google Gemini API key for AI-powered code analysis.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="gemini-key"
                  className="font-mono text-xs text-muted-foreground"
                >
                  API Key
                </Label>
                <Input
                  id="gemini-key"
                  type="password"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  placeholder="AIza..."
                  className="font-mono text-sm bg-input border-border/60"
                  data-ocid="admin.gemini.input"
                />
              </div>
              <Button
                onClick={handleSetGeminiKey}
                disabled={settingGemini || !geminiKey.trim()}
                variant="outline"
                className="border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10"
                data-ocid="admin.gemini.submit_button"
              >
                {settingGemini ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Key className="w-4 h-4 mr-2" />
                    Save Gemini Key
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* GitHub Token */}
          <Card className="glass border-green-400/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Github className="w-5 h-5 text-green-400" />
                GitHub Token
              </CardTitle>
              <CardDescription>
                Set your GitHub personal access token to fetch repository
                contents.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="github-token"
                  className="font-mono text-xs text-muted-foreground"
                >
                  Personal Access Token
                </Label>
                <Input
                  id="github-token"
                  type="password"
                  value={githubToken}
                  onChange={(e) => setGithubToken(e.target.value)}
                  placeholder="ghp_..."
                  className="font-mono text-sm bg-input border-border/60"
                  data-ocid="admin.github.input"
                />
              </div>
              <Button
                onClick={handleSetGithubToken}
                disabled={settingGithub || !githubToken.trim()}
                variant="outline"
                className="border-green-400/30 text-green-400 hover:bg-green-400/10"
                data-ocid="admin.github.submit_button"
              >
                {settingGithub ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Github className="w-4 h-4 mr-2" />
                    Save GitHub Token
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </main>

      <footer className="border-t border-border/40 py-6 mt-20">
        <div className="max-w-3xl mx-auto px-6 text-center">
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
