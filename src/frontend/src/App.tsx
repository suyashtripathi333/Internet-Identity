import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import AdminPage from "./pages/AdminPage";
import AnalysisDetailPage from "./pages/AnalysisDetailPage";
import DashboardPage from "./pages/DashboardPage";
import LandingPage from "./pages/LandingPage";

export type Page =
  | { name: "landing" }
  | { name: "dashboard" }
  | { name: "analysis"; id: string }
  | { name: "admin" };

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const [page, setPage] = useState<Page>({ name: "landing" });

  const isAuthenticated = !!identity;

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground font-mono text-sm">
            Initializing...
          </p>
        </div>
      </div>
    );
  }

  // Admin page accessible regardless of auth
  if (page.name === "admin") {
    return (
      <>
        <AdminPage
          onBack={() => {
            if (isAuthenticated) {
              setPage({ name: "dashboard" });
            } else {
              setPage({ name: "landing" });
            }
          }}
        />
        <Toaster />
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <LandingPage onAdminClick={() => setPage({ name: "admin" })} />
        <Toaster />
      </>
    );
  }

  if (page.name === "analysis") {
    return (
      <>
        <AnalysisDetailPage
          analysisId={page.id}
          onBack={() => setPage({ name: "dashboard" })}
        />
        <Toaster />
      </>
    );
  }

  return (
    <>
      <DashboardPage
        onViewAnalysis={(id) => setPage({ name: "analysis", id })}
        onAdminClick={() => setPage({ name: "admin" })}
      />
      <Toaster />
    </>
  );
}
