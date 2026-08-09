"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Apple,
  Droplet,
  Dumbbell,
  Moon,
  Plus,
  Minus,
  Check,
  AlertTriangle,
  Calendar,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function TrackerPage() {
  const router = useRouter();
  const [today, setToday] = useState(new Date().toISOString().split("T")[0]);
  const [habit, setHabit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [meals, setMeals] = useState(0);
  const [water, setWater] = useState(0);
  const [workoutDone, setWorkoutDone] = useState(false);
  const [sleep, setSleep] = useState(0);

  const fetchTodaysHabit = useCallback(async () => {
    try {
      const res = await fetch(`/api/habits?from=${today}&to=${today}`);
      if (!res.ok) throw new Error("Failed to fetch");

      const data = await res.json();
      const todayHabit = data.data?.[0];

      if (todayHabit) {
        setMeals(todayHabit.meals?.completed || 0);
        setWater(todayHabit.waterMl?.consumed || 0);
        setWorkoutDone(todayHabit.workoutDone || false);
        setSleep(todayHabit.sleepHours || 0);
        setHabit(todayHabit);
      } else {
        setMeals(0);
        setWater(0);
        setWorkoutDone(false);
        setSleep(0);
        setHabit(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await fetchTodaysHabit();
      if (cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchTodaysHabit]);

  async function saveHabit() {
    if (!today) return;

    setSaving(true);
    try {
      const res = await fetch("/api/habits", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: today,
          meals: { completed: meals, target: 3 },
          waterMl: { consumed: water, target: 2000 },
          workoutDone,
          sleepHours: sleep,
        }),
      });

      if (!res.ok) throw new Error("Failed to save");

      setError("");
      setHabit(await res.json());
      setTimeout(() => fetchTodaysHabit(), 500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const completedAll = meals >= 3 && water >= 2000 && workoutDone && sleep >= 7;
  const completionPercentage = Math.round(
    ((meals >= 3 ? 25 : (meals / 3) * 25) +
      (water >= 2000 ? 25 : (water / 2000) * 25) +
      (workoutDone ? 25 : 0) +
      (sleep >= 7 ? 25 : (sleep / 7) * 25)) /
      100
  );

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-6 space-y-4">
        <div className="h-12 bg-muted rounded animate-pulse" />
        <div className="h-96 bg-muted rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold text-foreground">Daily Tracker</h1>
              <p className="text-muted-foreground mt-2">Log your habits to build your streak 🔥</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-amber-600">{completionPercentage}%</div>
              <p className="text-sm text-muted-foreground">Complete</p>
            </div>
          </div>

          {/* Date Picker */}
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              className="h-10 rounded-lg"
              onClick={() => {
                const date = new Date(today);
                date.setDate(date.getDate() - 1);
                setToday(date.toISOString().split("T")[0]);
              }}
            >
              ← Previous
            </Button>
            <Input
              type="date"
              value={today}
              onChange={(e) => setToday(e.target.value)}
              className="h-10 rounded-lg w-40"
            />
            <Button
              variant="outline"
              size="sm"
              className="h-10 rounded-lg"
              onClick={() => {
                const date = new Date(today);
                date.setDate(date.getDate() + 1);
                setToday(date.toISOString().split("T")[0]);
              }}
              disabled={new Date(today) >= new Date()}
            >
              Next →
            </Button>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Tracker Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Meals */}
          <Card className="shadow-sm hover:shadow-md transition-all duration-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-500/20 rounded-lg">
                    <Apple className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <CardTitle>Meals</CardTitle>
                    <CardDescription>Daily nutrition</CardDescription>
                  </div>
                </div>
                {meals >= 3 && <Check className="w-5 h-5 text-emerald-500" />}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-foreground">{meals}/3</p>
                  <p className="text-xs text-muted-foreground">meals tracked</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-10 w-10 rounded-lg"
                    onClick={() => setMeals(Math.max(0, meals - 1))}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    className="h-10 w-10 bg-amber-600 hover:bg-amber-700 text-white shadow-sm hover:shadow-md rounded-lg transition-all hover:scale-110"
                    onClick={() => setMeals(Math.min(5, meals + 1))}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-amber-600 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (meals / 3) * 100)}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Water */}
          <Card className="shadow-sm hover:shadow-md transition-all duration-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-500/20 rounded-lg">
                    <Droplet className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle>Water</CardTitle>
                    <CardDescription>Daily hydration</CardDescription>
                  </div>
                </div>
                {water >= 2000 && <Check className="w-5 h-5 text-emerald-500" />}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-foreground">{water}</p>
                  <p className="text-xs text-muted-foreground">ml / 2000ml target</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-10 w-10 rounded-lg"
                    onClick={() => setWater(Math.max(0, water - 250))}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    className="h-10 w-10 bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow-md rounded-lg transition-all hover:scale-110"
                    onClick={() => setWater(Math.min(3000, water + 250))}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (water / 2000) * 100)}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Workout */}
          <Card className="shadow-sm hover:shadow-md transition-all duration-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-3 ${workoutDone ? 'bg-emerald-500/20' : 'bg-muted'} rounded-lg`}>
                    <Dumbbell className={`w-6 h-6 ${workoutDone ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                  </div>
                  <div>
                    <CardTitle>Workout</CardTitle>
                    <CardDescription>Daily exercise</CardDescription>
                  </div>
                </div>
                {workoutDone && <Check className="w-5 h-5 text-emerald-500" />}
              </div>
            </CardHeader>
            <CardContent>
              <Button
                variant={workoutDone ? undefined : "outline"}
                onClick={() => setWorkoutDone(!workoutDone)}
                className={`w-full h-12 font-semibold rounded-lg transition-all duration-200 hover:scale-105 ${
                  workoutDone
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow-md'
                    : ''
                }`}
              >
                {workoutDone ? '✓ Completed Today' : 'Mark as Complete'}
              </Button>
            </CardContent>
          </Card>

          {/* Sleep */}
          <Card className="shadow-sm hover:shadow-md transition-all duration-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-violet-500/20 rounded-lg">
                    <Moon className="w-6 h-6 text-violet-600" />
                  </div>
                  <div>
                    <CardTitle>Sleep</CardTitle>
                    <CardDescription>Daily rest</CardDescription>
                  </div>
                </div>
                {sleep >= 7 && <Check className="w-5 h-5 text-emerald-500" />}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-foreground">{sleep}</p>
                  <p className="text-xs text-muted-foreground">hours / 7h target</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-10 w-10 rounded-lg"
                    onClick={() => setSleep(Math.max(0, sleep - 1))}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    className="h-10 w-10 bg-violet-600 hover:bg-violet-700 text-white shadow-sm hover:shadow-md rounded-lg transition-all hover:scale-110"
                    onClick={() => setSleep(Math.min(12, sleep + 1))}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-violet-600 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (sleep / 7) * 100)}%` }}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Summary & Save */}
        <div className="space-y-4">
          {completedAll && (
            <Alert className="border-emerald-200 bg-emerald-50">
              <Check className="h-4 w-4 text-emerald-600" />
              <AlertDescription className="text-emerald-800">
                🎉 Amazing! You&apos;ve completed all your daily goals today!
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            <Button
              onClick={saveHabit}
              disabled={saving}
              className="flex-1 h-12 bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm hover:shadow-md transition-all duration-200 font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : "Save Progress"}
            </Button>
            <Button
              variant="outline"
              className="h-12 px-8 font-semibold rounded-lg transition-all duration-200 hover:scale-105"
              onClick={async () => {
                await saveHabit();
                router.push("/dashboard");
              }}
            >
              Done
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Today&apos;s Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Meals:</span>
                <span className="text-foreground font-medium">{meals}/3 {meals >= 3 ? '✓' : ''}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Water:</span>
                <span className="text-foreground font-medium">{water}ml {water >= 2000 ? '✓' : ''}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Workout:</span>
                <span className="text-foreground font-medium">{workoutDone ? 'Done ✓' : 'Pending'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Sleep:</span>
                <span className="text-foreground font-medium">{sleep}h {sleep >= 7 ? '✓' : ''}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
