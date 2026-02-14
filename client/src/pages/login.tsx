import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PrismLogo } from "@/components/prism-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowLeft, Shield } from "lucide-react";
import { Link } from "wouter";

export default function Login() {
  const handleGetStarted = () => {
    window.location.href = "/onboarding";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-4 px-4 py-3">
          <Link href="/">
            <div className="flex items-center gap-2 text-sm text-muted-foreground hover-elevate rounded-md px-2 py-1 cursor-pointer">
              <ArrowLeft className="h-4 w-4" />
              Back
            </div>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <div className="flex justify-center mb-4">
              <PrismLogo size="lg" />
            </div>
            <p className="text-muted-foreground text-sm mt-2">
              See Clearly. Read Accurately. Move Confidently.
            </p>
          </div>

          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="text-center">
                  <h2 className="text-lg font-semibold">Welcome to PRISM</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Sign in with BEM to access your AI copilot
                  </p>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleGetStarted}
                  data-testid="button-get-started"
                >
                  Get Started
                </Button>

                <div className="flex items-center gap-2 rounded-md bg-muted/50 p-3 text-xs text-muted-foreground">
                  <Shield className="h-4 w-4 shrink-0" />
                  <span>Your data is never stored. All analysis is done in real-time and discarded.</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
