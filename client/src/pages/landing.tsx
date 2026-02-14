import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PrismLogo } from "@/components/prism-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Eye,
  Shield,
  Sparkles,
  ArrowRight,
  Scan,
  MessageSquareWarning,
  Reply,
  Lock,
  Zap,
  Brain,
} from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-4 px-4 py-3">
          <PrismLogo size="sm" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/onboarding">
              <Button data-testid="button-login-header">Sign In</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 via-transparent to-rose-500/5 dark:from-pink-500/10 dark:to-rose-500/10" />
        <div className="absolute top-20 left-1/4 h-72 w-72 rounded-full bg-pink-500/10 blur-3xl dark:bg-pink-500/5" />
        <div className="absolute bottom-10 right-1/4 h-56 w-56 rounded-full bg-rose-500/10 blur-3xl dark:bg-rose-500/5" />

        <div className="relative mx-auto max-w-4xl px-4 py-24 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-pink-500/10 px-4 py-1.5 text-sm font-medium text-pink-600 dark:text-pink-400">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Personal Agency Platform
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
            <span className="block">See Clearly.</span>
            <span className="block bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500 bg-clip-text text-transparent">
              Read Accurately.
            </span>
            <span className="block">Move Confidently.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            PRISM combines presence intelligence with protection intelligence
            into a unified AI copilot — helping you navigate networking,
            workplace dynamics, and social interactions with confidence and
            safety.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/onboarding">
              <Button size="lg" data-testid="button-get-started">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <a href="#features">
              <Button size="lg" variant="outline" data-testid="button-learn-more">
                Learn More
              </Button>
            </a>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-14 text-center">
          <h2 className="text-3xl font-bold tracking-tight">Two Powerful Modules</h2>
          <p className="mt-3 text-muted-foreground">
            Outbound confidence meets inbound safety
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="group relative overflow-visible">
            <CardContent className="p-6">
              <div className="mb-4 inline-flex items-center justify-center rounded-md bg-rose-500/10 p-2.5">
                <Eye className="h-6 w-6 text-rose-500" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">Presence AI</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                Context-aware styling intelligence that analyzes how you show
                up. Upload a photo, describe the context, and get personalized
                coaching.
              </p>
              <ul className="space-y-2">
                {[
                  { icon: Scan, text: "Vibe analysis of your look" },
                  { icon: Zap, text: "Context alignment scoring" },
                  { icon: Sparkles, text: "Actionable coaching tips" },
                ].map((item) => (
                  <li key={item.text} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <item.icon className="h-3.5 w-3.5 text-rose-500" />
                    {item.text}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="group relative overflow-visible">
            <CardContent className="p-6">
              <div className="mb-4 inline-flex items-center justify-center rounded-md bg-destructive/10 p-2.5">
                <Shield className="h-6 w-6 text-destructive" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">Protection AI</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                Red flag radar and boundary builder. Analyze messages for
                manipulation patterns and generate tiered responses.
              </p>
              <ul className="space-y-2">
                {[
                  { icon: MessageSquareWarning, text: "Red flag detection with vibe scoring" },
                  { icon: Reply, text: "3-tier boundary response generator" },
                  { icon: Lock, text: "Work & Dating context modes" },
                ].map((item) => (
                  <li key={item.text} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <item.icon className="h-3.5 w-3.5 text-destructive" />
                    {item.text}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="border-t bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-bold tracking-tight">How It Works</h2>
            <p className="mt-3 text-muted-foreground">
              Three simple steps to clarity and confidence
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                icon: Brain,
                title: "Upload & Describe",
                desc: "Share an image or paste a message. Provide the context for the most accurate analysis.",
              },
              {
                step: "02",
                icon: Sparkles,
                title: "AI Analysis",
                desc: "PRISM's AI evaluates presence signals or detects manipulation patterns in real-time.",
              },
              {
                step: "03",
                icon: ArrowRight,
                title: "Take Action",
                desc: "Get coaching tips, vibe scores, and ready-to-use boundary responses you can copy and send.",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10">
                  <item.icon className="h-5 w-5 text-rose-500" />
                </div>
                <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-rose-500">
                  Step {item.step}
                </div>
                <h3 className="mb-2 text-lg font-semibold">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h2 className="text-3xl font-bold tracking-tight">
          Ready to see the full spectrum?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Join PRISM and navigate every interaction with clarity, confidence,
          and safety.
        </p>
        <div className="mt-8">
          <Link href="/onboarding">
            <Button size="lg" data-testid="button-cta-bottom">
              Get Started Free
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t py-8">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-4 px-4">
          <PrismLogo size="sm" />
          <p className="text-sm text-muted-foreground">
            Built with MiniMax AI for HackAI 2025
          </p>
        </div>
      </footer>
    </div>
  );
}
