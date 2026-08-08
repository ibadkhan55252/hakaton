"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Flame,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Utensils,
  Dumbbell,
  Activity,
  Target,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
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

const StatCard = ({ icon: Icon, iconColor, label, value, subtitle, trend }) => (
  <Card className="relative overflow-hidden">
    <CardHeader className="pb-2">
      <CardDescription className="flex items-center gap-2">
        <Icon className={`size-4 ${iconColor}`} aria-hidden="true" />
        <span>{label}</span>
      </CardDescription>
    </CardHeader>
    <CardContent>
      <div className="flex items-end justify-between gap-2">
        <div className="flex-1">
          <p className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            {value}
          </p>
          {subtitle && <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {trend && (
          <div className={`flex items-center gap-1 rounded-full px-2 py-1 ${
            trend > 0
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
              : 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-400'
          }`}>
            {trend > 0 ? (
              <ArrowUpRight className="size-3" />
            ) : (
              <ArrowDownRight className="size-3" />
            )}
            <span className="text-xs font-medium">{Math.abs(trend)}</span>
          </div>
        )}
      </div>
    </CardContent>
  </Card>
);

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

  // Process weight data for chart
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

  // Calculate weight delta
  const currentWeight = sortedProgress[sortedProgress.length - 1]?.weightKg;
  const startWeight = sortedProgress[0]?.weightKg;
  const weightDelta = currentWeight && startWeight ? currentWeight - startWeight : 0;

  // Process streak data (simplified - last 14 days)
  const streakData = Array.isArray(habits)
    ? habits
        .slice(-14)
        .map((h) => ({
          day: new Date(h.date).toLocaleDateString("en-US", { weekday: "short" }),
          completed: h.completedAll ? 1 : 0,
        }))
    : [];

  const skeletonLoading = loading;

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {skeletonLoading ? (
            <>
              <Skeleton className="h-9 w-48" />
              <Skeleton className="mt-2 h-4 w-72" />
            </>
          ) : (
            <>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Hey, {user?.name?.split(" ")[0] ?? "there"} 👋
              </h1>
              <p className="mt-1 text-muted-foreground">
                Here&apos;s your coaching snapshot for today.
              </p>
            </>
          )}
        </div>
        <Button asChild size="lg">
          <Link href="/plan">
            <Sparkles className="size-4" aria-hidden="true" />
            {plans?.diet || plans?.workout ? "View plans" : "Generate plans"}
          </Link>
        </Button>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {skeletonLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <StatCard
              icon={Flame}
              iconColor="text-amber-600"
              label="Streak"
              value={`${user?.currentStreak ?? 0} days`}
              subtitle={`Best: ${user?.bestStreak ?? 0} days`}
              trend={user?.currentStreak ?? 0}
            />

            <StatCard
              icon={TrendingUp}
              iconColor="text-emerald-600"
              label="Fitness Score"
              value={`${user?.fitnessScore ?? 0}/100`}
              subtitle="Based on your activity"
            />

            <StatCard
              icon={Utensils}
              iconColor="text-orange-600"
              label="Daily Calories"
              value={dietCalories ? `${dietCalories.toLocaleString()}` : "—"}
              subtitle={dietCalories ? "From your diet plan" : "Generate a plan"}
            />

            <StatCard
              icon={Dumbbell}
              iconColor="text-blue-600"
              label="Training"
              value={workoutDays ? `${workoutDays}/week` : "—"}
              subtitle={workoutDays ? `${plans.workout.content.split?.replace(/_/g, " ")} split` : "No plan"}
            />
          </>
        )}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2 mb-6">
        {/* Weight Progress Chart */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>Weight Progress</CardTitle>
                <CardDescription>Last 12 weeks</CardDescription>
              </div>
              {currentWeight && (
                <div className="text-right">
                  <p className="text-2xl font-bold">{currentWeight} kg</p>
                  {weightDelta !== 0 && (
                    <div className={`flex items-center gap-1 justify-end mt-1 ${
                      weightDelta < 0 ? 'text-emerald-600' : 'text-red-600'
                    }`}>
                      {weightDelta < 0 ? (
                        <ArrowDownRight className="size-4" />
                      ) : (
                        <ArrowUpRight className="size-4" />
                      )}
                      <span className="text-sm font-medium">{Math.abs(weightDelta).toFixed(1)} kg</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {weightData && weightData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={weightData}>
                  <defs>
                    <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" className="text-xs text-muted-foreground" />
                  <YAxis className="text-xs text-muted-foreground" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                    formatter={(value) => [`${value} kg`, "Weight"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="weight"
                    stroke="hsl(var(--primary))"
                    fillOpacity={1}
                    fill="url(#colorWeight)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                <p>No progress data yet. Start logging your weight!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Consistency Chart */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>Weekly Consistency</CardTitle>
                <CardDescription>Last 14 days</CardDescription>
              </div>
              <Badge variant="outline">
                {streakData.filter((d) => d.completed).length}/14 days
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {streakData && streakData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={streakData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="day" className="text-xs text-muted-foreground" />
                  <YAxis
                    type="number"
                    domain={[0, 1]}
                    ticks={[0, 1]}
                    tickFormatter={(v) => (v === 1 ? "Done" : "Missed")}
                    className="text-xs text-muted-foreground"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                    formatter={(value) => [value === 1 ? "✓ Completed" : "✗ Missed"]}
                  />
                  <Line
                    type="stepAfter"
                    dataKey="completed"
                    stroke="hsl(var(--primary))"
                    dot={{ fill: "hsl(var(--primary))", r: 4 }}
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                <p>Start logging your habits to see your consistency!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Next Steps & Actions */}
      <div className="grid gap-6 lg:grid-cols-3 mb-6">
        {/* Quick Actions */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Jump into the features that move the needle.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button asChild variant="outline" className="justify-between h-auto py-3">
                <Link href="/tracker">
                  <div className="text-left">
                    <div className="font-medium">Log Today</div>
                    <div className="text-xs text-muted-foreground">Meals, water, workout</div>
                  </div>
                  <ArrowRight className="size-4 flex-shrink-0" aria-hidden="true" />
                </Link>
              </Button>

              <Button asChild variant="outline" className="justify-between h-auto py-3">
                <Link href="/plan">
                  <div className="text-left">
                    <div className="font-medium">
                      {plans?.diet ? "Review Diet" : "Create Diet"}
                    </div>
                    <div className="text-xs text-muted-foreground">AI-personalized plan</div>
                  </div>
                  <ArrowRight className="size-4 flex-shrink-0" aria-hidden="true" />
                </Link>
              </Button>

              <Button asChild variant="outline" className="justify-between h-auto py-3">
                <Link href="/plan">
                  <div className="text-left">
                    <div className="font-medium">
                      {plans?.workout ? "Review Workout" : "Create Workout"}
                    </div>
                    <div className="text-xs text-muted-foreground">Customized routine</div>
                  </div>
                  <ArrowRight className="size-4 flex-shrink-0" aria-hidden="true" />
                </Link>
              </Button>

              <Button asChild variant="outline" className="justify-between h-auto py-3">
                <Link href="/progress">
                  <div className="text-left">
                    <div className="font-medium">Track Progress</div>
                    <div className="text-xs text-muted-foreground">Weekly check-in</div>
                  </div>
                  <ArrowRight className="size-4 flex-shrink-0" aria-hidden="true" />
                </Link>
              </Button>

              <Button asChild variant="outline" className="justify-between h-auto py-3">
                <Link href="/chat">
                  <div className="text-left">
                    <div className="font-medium">Chat with Coach</div>
                    <div className="text-xs text-muted-foreground">Ask questions anytime</div>
                  </div>
                  <ArrowRight className="size-4 flex-shrink-0" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Today's Focus */}
        {workoutFocus && (
          <Card>
            <CardHeader>
              <CardTitle>Today&apos;s Focus</CardTitle>
              <CardDescription>From your workout plan</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-primary/20">
                    <Activity className="size-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium capitalize">
                      {workoutFocus.replace(/_/g, " ")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {workoutDays} days per week
                    </p>
                  </div>
                </div>
                <Button asChild variant="default" className="w-full">
                  <Link href="/plan/workout">Start Workout</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Disclaimer */}
      <Alert className="bg-amber-50/50 text-amber-950 border-amber-200 dark:bg-amber-950/20 dark:text-amber-100 dark:border-amber-900/50">
        <AlertDescription className="flex items-start gap-2">
          <span className="text-lg">⚠️</span>
          <span>
            <strong>Medical Disclaimer:</strong> AI-generated guidance is not medical advice.
            Consult a healthcare professional before making major changes to your diet or
            exercise routine.
          </span>
        </AlertDescription>
      </Alert>
    </div>
  );
}
