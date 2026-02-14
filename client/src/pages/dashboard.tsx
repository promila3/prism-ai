import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Shield, ArrowRight } from "lucide-react";

export default function Dashboard() {
  const [, navigate] = useLocation();
  const userName = localStorage.getItem("prism_user_name") || "there";

  const handleResetOnboarding = () => {
    localStorage.removeItem("prism_onboarding_complete");
    localStorage.removeItem("prism_user_name");
    navigate("/onboarding");
  };

  return (
    <div className="min-h-screen bg-background relative">
      <div className="absolute top-0 left-0 right-0 h-72 bg-gradient-to-b from-pink-200/40 via-purple-200/30 to-transparent pointer-events-none" />

      <main className="relative mx-auto max-w-4xl px-4 py-12">
        <div className="flex flex-col items-center mb-10">
          <img
            src="/images/prism-logo.png"
            alt="PRISM"
            className="w-20 h-20 mb-6 object-contain"
            data-testid="img-prism-logo"
          />
          <h1 className="text-3xl font-bold tracking-tight text-center" data-testid="text-welcome">
            Welcome back, {userName}
          </h1>
          <p className="mt-2 text-muted-foreground text-center" data-testid="text-subtitle">
            Every Angle Covered
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Link href="/presence" data-testid="link-presence">
            <Card className="cursor-pointer group overflow-visible hover-elevate active-elevate-2 h-full">
              <CardContent className="p-6 flex flex-col h-full">
                <div className="mb-4 inline-flex items-center justify-center rounded-full bg-rose-500/10 p-3 self-start">
                  <Sparkles className="h-6 w-6 text-rose-500" />
                </div>
                <h2 className="text-lg font-semibold mb-1">Presence AI</h2>
                <p className="text-sm font-medium text-rose-500 mb-2">
                  Context-aware confidence intelligence
                </p>
                <p className="text-sm text-muted-foreground mb-4 flex-1">
                  Understand how you're showing up.
                </p>
                <span className="flex items-center gap-1 text-sm font-medium text-rose-500">
                  Get started <ArrowRight className="h-4 w-4" />
                </span>
              </CardContent>
            </Card>
          </Link>

          <Link href="/protection" data-testid="link-protection">
            <Card className="cursor-pointer group overflow-visible hover-elevate active-elevate-2 h-full">
              <CardContent className="p-6 flex flex-col h-full">
                <div className="mb-4 inline-flex items-center justify-center rounded-full bg-destructive/10 p-3 self-start">
                  <Shield className="h-6 w-6 text-destructive" />
                </div>
                <h2 className="text-lg font-semibold mb-1">Protection AI</h2>
                <p className="text-sm font-medium text-destructive mb-2">
                  Communication safety assistant
                </p>
                <p className="text-sm text-muted-foreground mb-4 flex-1">
                  Decode messages. Set boundaries.
                </p>
                <span className="flex items-center gap-1 text-sm font-medium text-destructive">
                  Get started <ArrowRight className="h-4 w-4" />
                </span>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="mt-10 text-center">
          <p className="text-xs text-muted-foreground max-w-lg mx-auto" data-testid="text-disclaimer">
            This tool provides communication coaching and contextual insights. It does not replace professional or legal advice. We do not store uploaded content.
          </p>
          <button
            onClick={handleResetOnboarding}
            className="mt-4 text-xs text-muted-foreground hover:text-rose-500 transition-colors underline"
            data-testid="button-reset-onboarding"
          >
            Reset Onboarding
          </button>
        </div>
      </main>
    </div>
  );
}
