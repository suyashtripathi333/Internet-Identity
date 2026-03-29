import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Clock,
  FolderOpen,
  GitBranch,
  Loader2,
  LogOut,
  Search,
  Settings,
  Trash2,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { AnalysisRecord, AnalysisStatus } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useDeleteAnalysis,
  useGetHistory,
  useSubmitAnalysis,
} from "../hooks/useQueries";

interface DashboardPageProps {
  onViewAnalysis: (id: string) => void;
  onAdminClick: () => void;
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
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AnalysisCard({
  analysis,
  index,
  onView,
  onDelete,
  isDeleting,
}: {
  analysis: AnalysisRecord;
  index: number;
  onView: () => void;
  onDelete: () => void;
  isDeleting: boolean;
}) {
  const status = getStatusConfig(analysis.status);
  const StatusIcon = status.icon;
  const isActive =
    "pending" in analysis.status || "processing" in analysis.status;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25, delay: index * 0.05 }}
      data-ocid={`history.item.${index + 1}`}
    >
      <Card
        className="glass hover:border-primary/40 transition-all duration-300 cursor-pointer group"
        onClick={onView}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <GitBranch className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="font-mono text-sm font-medium truncate">
                {analysis.repoName || analysis.repoUrl}
              </span>
            </div>
            <Badge
              variant="outline"
              className={`shrink-0 text-xs font-mono ${status.color} ${status.bg} border`}
            >
              <StatusIcon
                className={`w-3 h-3 mr-1 ${isActive ? "animate-spin" : ""}`}
              />
              {status.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-xs text-muted-foreground font-mono truncate mb-4">
            {analysis.repoUrl}
          </p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {formatDate(analysis.createdAt)}
            </span>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-muted-foreground hover:text-foreground"
                onClick={(e) => {
                  e.stopPropagation();
                  onView();
                }}
                data-ocid={`history.item.${index + 1}`}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-muted-foreground hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                disabled={isDeleting}
                data-ocid={`history.delete_button.${index + 1}`}
              >
                {isDeleting ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Trash2 className="w-3 h-3" />
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function DashboardPage({
  onViewAnalysis,
  onAdminClick,
}: DashboardPageProps) {
  const { identity, clear } = useInternetIdentity();
  const [repoUrl, setRepoUrl] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: history, isLoading: historyLoading } = useGetHistory();
  const submitMutation = useSubmitAnalysis();
  const deleteMutation = useDeleteAnalysis();

  const principal = identity?.getPrincipal().toString() ?? "";
  const truncatedPrincipal =
    principal.length > 20
      ? `${principal.slice(0, 10)}...${principal.slice(-6)}`
      : principal;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl.trim()) return;
    try {
      await submitMutation.mutateAsync(repoUrl.trim());
      setRepoUrl("");
      toast.success("Analysis started! We'll notify you when it's ready.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to start analysis",
      );
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Analysis deleted");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete analysis",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary/20 border border-primary/40 flex items-center justify-center">
              <GitBranch className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight">
              CodeScan AI
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block font-mono text-xs text-muted-foreground bg-secondary/50 px-3 py-1.5 rounded-md border border-border/60">
              {truncatedPrincipal}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={onAdminClick}
              className="text-muted-foreground hover:text-foreground"
              data-ocid="dashboard.admin.button"
            >
              <Settings className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={clear}
              className="border-border/60 text-muted-foreground hover:text-foreground gap-2"
              data-ocid="dashboard.logout.button"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* New Analysis */}
        <motion.section
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="glass rounded-2xl p-8 border-primary/20">
            <div className="mb-6">
              <h2 className="text-2xl font-display font-bold mb-1">
                New Analysis
              </h2>
              <p className="text-muted-foreground text-sm">
                Enter a public GitHub repository URL to start an AI-powered code
                review.
              </p>
            </div>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/owner/repo"
                  className="pl-10 bg-input border-border/60 font-mono text-sm h-11 focus:ring-primary"
                  disabled={submitMutation.isPending}
                  data-ocid="analysis.input"
                />
              </div>
              <Button
                type="submit"
                disabled={submitMutation.isPending || !repoUrl.trim()}
                className="bg-primary text-primary-foreground hover:bg-primary/90 glow-purple h-11 px-6 shrink-0"
                data-ocid="analysis.submit_button"
              >
                {submitMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing...
                  </span>
                ) : (
                  "Analyze Repository"
                )}
              </Button>
            </form>
          </div>
        </motion.section>

        {/* History */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-display font-bold">Analysis History</h2>
            {history && history.length > 0 && (
              <Badge
                variant="outline"
                className="font-mono text-xs border-border/60 text-muted-foreground"
              >
                {history.length} analyses
              </Badge>
            )}
          </div>

          {historyLoading ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              data-ocid="history.loading_state"
            >
              {[1, 2, 3].map((i) => (
                <Card key={i} className="glass">
                  <CardHeader>
                    <Skeleton className="h-4 w-3/4 bg-muted" />
                    <Skeleton className="h-3 w-1/2 bg-muted" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-3 w-full bg-muted" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : history && history.length > 0 ? (
            <AnimatePresence mode="popLayout">
              <div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                data-ocid="history.list"
              >
                {history.map((analysis, i) => (
                  <AnalysisCard
                    key={analysis.id}
                    analysis={analysis}
                    index={i}
                    onView={() => onViewAnalysis(analysis.id)}
                    onDelete={() => handleDelete(analysis.id)}
                    isDeleting={deletingId === analysis.id}
                  />
                ))}
              </div>
            </AnimatePresence>
          ) : (
            <motion.div
              className="text-center py-20 glass rounded-2xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              data-ocid="history.empty_state"
            >
              <FolderOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-2">No analyses yet</h3>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                Submit a GitHub repository URL above to get your first
                AI-powered code review.
              </p>
            </motion.div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-6 mt-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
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
