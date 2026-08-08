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
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center">
      {/* Top Navigation for Mobile */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4 lg:hidden flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
            <Flame className="w-4 h-4" />
          </div>
          <span className="text-sm font-bold text-white">AI Fitness Coach</span>
        </Link>
      </div>

      <div className="w-full h-screen flex">
        {/* Left Side - Copy */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-12 relative">
          <Link href="/" className="absolute top-6 left-6 flex items-center gap-2 hover:opacity-80 transition">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
              <Home className="w-6 h-6" />
            </div>
            <span className="text-white font-semibold">Home</span>
          </Link>

          <div className="mb-12">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                <Flame className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold text-white">AI Fitness Coach</span>
            </div>

            <h1 className="text-5xl font-bold text-white mb-6">
              Start your fitness transformation today
            </h1>
            <p className="text-xl text-slate-400 mb-12">
              Get a personalized AI fitness coach that adapts to your goals, schedule, and experience level. Transform your body in weeks, not months.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <Zap className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <p className="font-semibold text-white mb-1">AI Workouts & Nutrition</p>
                <p className="text-sm text-slate-400">Personalized plans tailored to your goals and equipment</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <Target className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <p className="font-semibold text-white mb-1">Track & Improve</p>
                <p className="text-sm text-slate-400">Weekly progress reports with AI-generated insights</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <Users className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <p className="font-semibold text-white mb-1">24/7 AI Coach</p>
                <p className="text-sm text-slate-400">Chat anytime about form, nutrition, motivation and more</p>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-800">
            <p className="text-sm text-slate-400 mb-3">Trusted by fitness enthusiasts worldwide</p>
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-full border-2 border-slate-900"
                  />
                ))}
              </div>
              <p className="text-sm text-slate-400">+500 active members achieving results</p>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-full lg:w-1/2 px-4 sm:px-6 lg:px-12 py-8 lg:py-0 flex items-center justify-center">
          <div className="w-full max-w-md">
            <div className="text-center mb-8 lg:text-left">
              <h2 className="text-3xl font-bold text-white mb-2">Create your account</h2>
              <p className="text-slate-400">Join thousands transforming their fitness</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <Alert variant="destructive" className="bg-red-500/10 border-red-500/30">
                  <AlertDescription className="text-red-200">{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="name" className="text-white">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  autoComplete="name"
                  placeholder="Alex Carter"
                  className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-orange-500 focus:ring-orange-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-white">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-orange-500 focus:ring-orange-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-white">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 focus:border-orange-500 focus:ring-orange-500"
                  required
                />
                <p className="text-xs text-slate-400 mt-1">Must be at least 8 characters</p>
              </div>

              <Button
                type="submit"
                disabled={pending}
                className="w-full mt-6 h-11 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                {pending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                {pending ? "Creating account…" : "Get Started Free"}
              </Button>

              <p className="text-xs text-slate-400 text-center mt-4">
                No credit card required • Start your free trial today
              </p>
            </form>

            <div className="mt-6 space-y-3">
              <p className="text-center text-slate-400">
                Already have an account?{" "}
                <Link href="/login" className="text-orange-500 hover:text-orange-400 font-semibold inline-flex items-center gap-1 transition">
                  Sign in <ArrowRight className="w-4 h-4" />
                </Link>
              </p>

              <div className="pt-3 border-t border-slate-700">
                <Link href="/" className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 hover:border-orange-500/50 hover:bg-slate-800/50 text-slate-300 hover:text-orange-400 transition-all duration-200">
                  <Home className="w-4 h-4" />
                  <span className="font-medium">Back to Home</span>
                </Link>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-800">
              <p className="text-xs text-slate-500 text-center">
                By signing up, you agree to our Terms of Service and Privacy Policy
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
