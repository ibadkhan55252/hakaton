"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Flame, Loader2, ArrowRight, Zap, Target, Users, Home } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { signupSchema } from "@/lib/validation/auth";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);

    const form = new FormData(event.currentTarget);
    const parsed = signupSchema.safeParse({
      name: form.get("name"),
      email: form.get("email"),
      password: form.get("password"),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setPending(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Signup failed");

      router.push("/onboarding");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background flex items-center">
      {/* Top Navigation for Mobile */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4 lg:hidden flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center">
            <Flame className="w-4 h-4" />
          </div>
          <span className="text-sm font-bold text-foreground">AI Fitness Coach</span>
        </Link>
      </div>

      <div className="w-full h-screen flex">
        {/* Left Side - Copy */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-12 relative">
          <Link href="/" className="absolute top-6 left-6 flex items-center gap-2 hover:opacity-80 transition">
            <div className="w-10 h-10 bg-primary text-primary-foreground rounded-lg flex items-center justify-center">
              <Home className="w-6 h-6" />
            </div>
            <span className="text-foreground font-semibold">Home</span>
          </Link>

          <div className="mb-12">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-primary text-primary-foreground rounded-lg flex items-center justify-center">
                <Flame className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold text-foreground">AI Fitness Coach</span>
            </div>

            <h1 className="text-5xl font-bold text-foreground mb-6">
              Start your fitness transformation today
            </h1>
            <p className="text-xl text-muted-foreground mb-12">
              Get a personalized AI fitness coach that adapts to your goals, schedule, and experience level. Transform your body in weeks, not months.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground mb-1">AI Workouts & Nutrition</p>
                <p className="text-sm text-muted-foreground">Personalized plans tailored to your goals and equipment</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Target className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground mb-1">Track & Improve</p>
                <p className="text-sm text-muted-foreground">Weekly progress reports with AI-generated insights</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground mb-1">24/7 AI Coach</p>
                <p className="text-sm text-muted-foreground">Chat anytime about form, nutrition, motivation and more</p>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-border">
            <p className="text-sm text-muted-foreground mb-3">Trusted by fitness enthusiasts worldwide</p>
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-full border-2 border-background"
                  />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">+500 active members achieving results</p>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full lg:w-1/2 px-4 sm:px-6 lg:px-12 py-8 lg:py-0 flex items-center justify-center">
          <div className="w-full max-w-md">
            <div className="text-center mb-8 lg:text-left">
              <h2 className="text-3xl font-bold text-foreground mb-2">Create your account</h2>
              <p className="text-muted-foreground">Join thousands transforming their fitness</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  autoComplete="name"
                  placeholder="Alex Carter"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">Must be at least 8 characters</p>
              </div>

              <Button
                type="submit"
                disabled={pending}
                className="w-full mt-6 h-12 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm hover:shadow-md transition-all duration-200 font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {pending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                {pending ? "Creating account…" : "Get Started Free"}
              </Button>

              <p className="text-xs text-muted-foreground text-center mt-4">
                No credit card required • Start your free trial today
              </p>
            </form>

            <div className="mt-6 space-y-3">
              <p className="text-center text-muted-foreground">
                Already have an account?{" "}
                <Link href="/login" className="text-primary hover:underline font-semibold inline-flex items-center gap-1 transition">
                  Sign in <ArrowRight className="w-4 h-4" />
                </Link>
              </p>

              <div className="pt-3 border-t border-border">
                <Link href="/" className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-input bg-background hover:bg-accent hover:text-accent-foreground font-medium transition-all duration-200 hover:scale-105">
                  <Home className="w-4 h-4" />
                  <span>Back to Home</span>
                </Link>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-xs text-muted-foreground text-center">
                By signing up, you agree to our Terms of Service and Privacy Policy
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
