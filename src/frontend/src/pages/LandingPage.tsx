import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Code2,
  GitBranch,
  Lightbulb,
  Settings,
  Shield,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface LandingPageProps {
  onAdminClick: () => void;
}

const features = [
  {
    icon: Shield,
    title: "Bug Detection",
    description:
      "AI-powered static analysis identifies security vulnerabilities, logic errors, and runtime bugs before they reach production.",
    color: "text-red-400",
  },
  {
    icon: Lightbulb,
    title: "Code Improvements",
    description:
      "Get actionable suggestions to enhance readability, maintainability, and adherence to best practices.",
    color: "text-yellow-400",
  },
  {
    icon: BarChart3,
    title: "Complexity Analysis",
    description:
      "Quantify cyclomatic complexity, identify hotspots, and get a clear picture of your codebase's health.",
    color: "text-blue-400",
  },
  {
    icon: Code2,
    title: "Readable Summary",
    description:
      "Understand any repository instantly with an AI-generated plain-English summary of what the code does.",
    color: "text-purple-400",
  },
];

const steps = [
  { num: "01", text: "Paste your GitHub repository URL" },
  { num: "02", text: "AI analyzes your entire codebase" },
  { num: "03", text: "Get detailed insights in seconds" },
];

export default function LandingPage({ onAdminClick }: LandingPageProps) {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background grid-bg relative overflow-hidden">
      {/* Background glow effects */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full opacity-20 blur-[100px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, oklch(0.64 0.22 290), transparent 70%)",
        }}
      />
      <div
        className="absolute top-1/3 right-0 w-[400px] h-[400px] rounded-full opacity-10 blur-[80px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, oklch(0.62 0.2 250), transparent 70%)",
        }}
      />

      {/* Navbar */}
      <header className="relative z-10 border-b border-border/40 bg-background/80 backdrop-blur-sm">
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
            <Button
              variant="ghost"
              size="sm"
              onClick={onAdminClick}
              className="text-muted-foreground hover:text-foreground"
              data-ocid="landing.admin.button"
            >
              <Settings className="w-4 h-4" />
            </Button>
            <Button
              onClick={login}
              disabled={isLoggingIn}
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/90 glow-purple"
              data-ocid="landing.login.button"
            >
              {isLoggingIn ? "Connecting..." : "Sign In"}
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative z-10 max-w-6xl mx-auto px-6 pt-24 pb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge
              variant="outline"
              className="mb-6 border-primary/40 text-primary bg-primary/10 font-mono text-xs"
            >
              <Zap className="w-3 h-3 mr-1" />
              Powered by Gemini AI
            </Badge>
          </motion.div>

          <motion.h1
            className="text-5xl md:text-7xl font-display font-bold tracking-tight leading-none mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            AI-powered code reviews
            <br />
            <span className="text-gradient">in seconds</span>
          </motion.h1>

          <motion.p
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Instantly analyze any GitHub repository. Detect bugs, get
            improvement suggestions, measure complexity, and understand your
            codebase — all with one click.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Button
              size="lg"
              onClick={login}
              disabled={isLoggingIn}
              className="bg-primary text-primary-foreground hover:bg-primary/90 glow-purple text-base px-8 h-12"
              data-ocid="landing.hero.login.button"
            >
              {isLoggingIn ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Connecting...
                </span>
              ) : (
                "Connect with Internet Identity"
              )}
            </Button>
          </motion.div>

          {/* Steps */}
          <motion.div
            className="mt-16 flex flex-col sm:flex-row gap-6 justify-center items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            {steps.map((step, i) => (
              <div key={step.num} className="flex items-center gap-3">
                <span className="font-mono text-xs text-primary font-bold">
                  {step.num}
                </span>
                <span className="text-sm text-muted-foreground">
                  {step.text}
                </span>
                {i < steps.length - 1 && (
                  <div className="hidden sm:block w-8 h-px bg-border ml-3" />
                )}
              </div>
            ))}
          </motion.div>
        </section>

        {/* Features */}
        <section className="relative z-10 max-w-6xl mx-auto px-6 py-20">
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            {features.map((f) => (
              <motion.div
                key={f.title}
                className="glass rounded-xl p-6 hover:border-primary/40 transition-all duration-300 group"
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
              >
                <div className="w-10 h-10 rounded-lg bg-secondary/50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <f.icon className={`w-5 h-5 ${f.color}`} />
                </div>
                <h3 className="font-semibold text-foreground mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {f.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* CTA */}
        <section className="relative z-10 max-w-6xl mx-auto px-6 py-20">
          <div className="glass rounded-2xl p-12 text-center border-primary/20">
            <h2 className="text-3xl font-display font-bold mb-4">
              Ready to scan your codebase?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Connect with Internet Identity to get started. No account setup
              required.
            </p>
            <Button
              size="lg"
              onClick={login}
              disabled={isLoggingIn}
              className="bg-primary text-primary-foreground hover:bg-primary/90 glow-purple px-10 h-12"
              data-ocid="landing.cta.login.button"
            >
              {isLoggingIn ? "Connecting..." : "Get Started Free"}
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/40 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground font-mono">
              CodeScan AI
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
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
