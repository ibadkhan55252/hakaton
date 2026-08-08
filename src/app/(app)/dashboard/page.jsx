"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Flame,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Utensils,
  Dumbbell,
  Activity,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  MessageCircle,
  Camera,
  Plus,
} from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

const MetricCard = ({ icon: Icon, label, value, change, unit = "" }) => {
  const isPositive = change >= 0;
  return (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 hover:border-orange-500/50 transition">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm text-slate-400 mb-1">{label}</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold">{value}</p>
              <span className="text-sm text-slate-400">{unit}</span>
            </div>
          </div>
          <div className={`p-3 rounded-lg ${isPositive ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
            <Icon className={`w-6 h-6 ${isPositive ? 'text-emerald-500' : 'text-red-500'}`} />
          </div>
        </div>
        {change !== null && (
          <div className={`flex items-center gap-1 mt-3 ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
            {isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            <span className="text-xs font-medium">{Math.abs(change)}% {isPositive ? 'up' : 'down'} this week</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [plans, setPlans] = useState(null);
  const [progress, setProgress] = useState(null);
  const [habits, setHabits] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/plans/active"),
      fetch("/api/progress"),
      fetch("/api/habits?from=2024-01-01&to=2099-12-31"),
    ])
      .then(async ([meRes, plansRes, progressRes, habitsRes]) => {
        const me = await meRes.json();
        const p = await plansRes.json();
        const prog = await progressRes.json();
        const hab = await habitsRes.json();

        if (meRes.ok) setUser(me.data.user);
        if (plansRes.ok) setPlans(p.data);
        if (progressRes.ok) setProgress(prog.data || []);
        if (habitsRes.ok) setHabits(hab.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const dietCalories = plans?.diet?.content?.dailyCalories ?? null;
  const workoutDays = plans?.workout?.content?.daysPerWeek ?? null;
  const workoutFocus = plans?.workout?.content?.days?.[0]?.focus ?? null;

  // Process weight data
  const sortedProgress = Array.isArray(progress)
    ? progress.sort((a, b) => new Date(a.weekOf) - new Date(b.weekOf))
    : [];

  const weightData = sortedProgress
    .slice(-12)
    .map((entry) => ({
      date: new Date(entry.weekOf).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      weight: entry.weightKg,
    }));

  const currentWeight = sortedProgress[sortedProgress.length - 1]?.weightKg;
  const startWeight = sortedProgress[0]?.weightKg;
  const weightDelta = currentWeight && startWeight ? currentWeight - startWeight : 0;

  // Process streak data
  const streakData = Array.isArray(habits)
    ? habits
        .slice(-14)
        .map((h) => ({
          day: new Date(h.date).toLocaleDateString("en-US", { weekday: "short" }),
          completed: h.completedAll ? 1 : 0,
        }))
    : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-12 w-48" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-40" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-emerald-400 font-medium">Streak Active</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold text-white">
                Welcome back, {user?.name?.split(" ")[0] || "Coach"}! 💪
              </h1>
              <p className="text-slate-400 mt-2">Here's your fitness snapshot for today</p>
            </div>
            <Button asChild size="lg" className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 w-full sm:w-auto">
              <Link href="/plan">
                <Sparkles className="w-4 h-4 mr-2" />
                {plans?.diet || plans?.workout ? "Update Plans" : "Generate Plans"}
              </Link>
            </Button>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            icon={Flame}
            label="Streak"
            value={user?.currentStreak ?? 0}
            unit="days"
            change={5}
          />
          <MetricCard
            icon={TrendingUp}
            label="Fitness Score"
            value={user?.fitnessScore ?? 0}
            unit="/100"
            change={12}
          />
          <MetricCard
            icon={Utensils}
            label="Daily Calories"
            value={dietCalories ? Math.round(dietCalories / 100) + "00" : "—"}
            unit=""
            change={null}
          />
          <MetricCard
            icon={Dumbbell}
            label="Training"
            value={workoutDays ?? "—"}
            unit={workoutDays ? "/week" : ""}
            change={null}
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Weight Progress */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-white">Weight Progress</CardTitle>
                  <CardDescription>Last 12 weeks tracking</CardDescription>
                </div>
                {currentWeight && (
                  <div className="text-right">
                    <p className="text-2xl font-bold text-white">{currentWeight} kg</p>
                    {weightDelta !== 0 && (
                      <div className={`flex items-center gap-1 justify-end mt-1 text-sm ${
                        weightDelta < 0 ? 'text-emerald-500' : 'text-red-500'
                      }`}>
                        {weightDelta < 0 ? (
                          <ArrowDownRight className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                        {Math.abs(weightDelta).toFixed(1)} kg
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {weightData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={weightData}>
                    <defs>
                      <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="rgb(249, 115, 22)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="rgb(249, 115, 22)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgb(71, 85, 105)" />
                    <XAxis dataKey="date" stroke="rgb(148, 163, 184)" />
                    <YAxis stroke="rgb(148, 163, 184)" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgb(15, 23, 42)",
                        border: "1px solid rgb(71, 85, 105)",
                        borderRadius: "6px",
                      }}
                      formatter={(value) => [`${value} kg`, "Weight"]}
                      labelStyle={{ color: "rgb(226, 232, 240)" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="weight"
                      stroke="rgb(249, 115, 22)"
                      fillOpacity={1}
                      fill="url(#colorWeight)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[300px] items-center justify-center text-slate-400">
                  <p>Start logging your weight!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Weekly Consistency */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-white">Weekly Consistency</CardTitle>
                  <CardDescription>Last 14 days</CardDescription>
                </div>
                <Badge className="bg-orange-500/20 text-orange-400">
                  {streakData.filter((d) => d.completed).length}/14 days
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {streakData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={streakData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgb(71, 85, 105)" />
                    <XAxis dataKey="day" stroke="rgb(148, 163, 184)" />
                    <YAxis stroke="rgb(148, 163, 184)" domain={[0, 1]} hide />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgb(15, 23, 42)",
                        border: "1px solid rgb(71, 85, 105)",
                        borderRadius: "6px",
                      }}
                      formatter={(value) => [value === 1 ? "✓ Completed" : "✗ Missed"]}
                      labelStyle={{ color: "rgb(226, 232, 240)" }}
                    />
                    <Bar
                      dataKey="completed"
                      fill="rgb(249, 115, 22)"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[300px] items-center justify-center text-slate-400">
                  <p>Start logging your habits!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Quick Actions</CardTitle>
                <CardDescription>Get moving with what matters most</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Button asChild variant="outline" className="border-slate-700 hover:bg-slate-800 justify-start h-auto py-3 px-4">
                    <Link href="/tracker">
                      <div className="flex items-start gap-3 w-full">
                        <Activity className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                        <div className="text-left">
                          <div className="font-semibold text-white">Log Today</div>
                          <div className="text-xs text-slate-400">Meals, water, workout</div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 ml-auto text-slate-500" />
                      </div>
                    </Link>
                  </Button>

                  <Button asChild variant="outline" className="border-slate-700 hover:bg-slate-800 justify-start h-auto py-3 px-4">
                    <Link href="/plan">
                      <div className="flex items-start gap-3 w-full">
                        <Target className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                        <div className="text-left">
                          <div className="font-semibold text-white">
                            {plans?.diet ? "View Diet" : "Create Diet"}
                          </div>
                          <div className="text-xs text-slate-400">AI-personalized plan</div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 ml-auto text-slate-500" />
                      </div>
                    </Link>
                  </Button>

                  <Button asChild variant="outline" className="border-slate-700 hover:bg-slate-800 justify-start h-auto py-3 px-4">
                    <Link href="/plan">
                      <div className="flex items-start gap-3 w-full">
                        <Dumbbell className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                        <div className="text-left">
                          <div className="font-semibold text-white">
                            {plans?.workout ? "Review Workout" : "Create Workout"}
                          </div>
                          <div className="text-xs text-slate-400">Customized routine</div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 ml-auto text-slate-500" />
                      </div>
                    </Link>
                  </Button>

                  <Button asChild variant="outline" className="border-slate-700 hover:bg-slate-800 justify-start h-auto py-3 px-4">
                    <Link href="/progress">
                      <div className="flex items-start gap-3 w-full">
                        <Camera className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                        <div className="text-left">
                          <div className="font-semibold text-white">Track Progress</div>
                          <div className="text-xs text-slate-400">Weekly check-in</div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 ml-auto text-slate-500" />
                      </div>
                    </Link>
                  </Button>

                  <Button asChild variant="outline" className="border-slate-700 hover:bg-slate-800 justify-start h-auto py-3 px-4">
                    <Link href="/chat">
                      <div className="flex items-start gap-3 w-full">
                        <MessageCircle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                        <div className="text-left">
                          <div className="font-semibold text-white">Chat Coach</div>
                          <div className="text-xs text-slate-400">Ask anytime</div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 ml-auto text-slate-500" />
                      </div>
                    </Link>
                  </Button>

                  <Button asChild className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 justify-start h-auto py-3 px-4">
                    <Link href="/plan">
                      <div className="flex items-start gap-3 w-full">
                        <Plus className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <div className="text-left">
                          <div className="font-semibold">Add More</div>
                          <div className="text-xs opacity-90">Explore features</div>
                        </div>
                      </div>
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Motivational Card */}
          <Card className="bg-gradient-to-br from-orange-500 to-red-600 border-0 text-white">
            <CardHeader>
              <CardTitle className="text-white">You're Crushing It! 🔥</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm opacity-90 mb-2">Current Streak</p>
                <p className="text-3xl font-bold">{user?.currentStreak ?? 0} days</p>
                <p className="text-xs opacity-75 mt-1">Keep the momentum going!</p>
              </div>
              <Button asChild className="w-full bg-white text-orange-600 hover:bg-gray-100 font-semibold">
                <Link href="/tracker">Continue Today</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Medical Disclaimer */}
        <Alert className="mt-8 border-orange-500/30 bg-orange-500/10">
          <AlertDescription className="text-orange-100">
            <strong>Disclaimer:</strong> AI-generated guidance is not medical advice. Consult a healthcare professional before making major changes.
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
