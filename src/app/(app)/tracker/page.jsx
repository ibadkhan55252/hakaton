"use client";

import { useEffect, useState } from "react";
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

  useEffect(() => {
    fetchTodaysHabit();
  }, [today]);

  async function fetchTodaysHabit() {
    try {
      setLoading(true);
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
  }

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
        <div className="h-12 bg-slate-800 rounded animate-pulse" />
        <div className="h-96 bg-slate-800 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold text-white">Daily Tracker</h1>
              <p className="text-slate-400 mt-2">Log your habits to build your streak 🔥</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-orange-500">{completionPercentage}%</div>
              <p className="text-sm text-slate-400">Complete</p>
            </div>
          </div>

          {/* Date Picker */}
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              className="border-slate-700 hover:bg-slate-800"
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
              className="bg-slate-800 border-slate-700 text-white w-40"
            />
            <Button
              variant="outline"
              size="sm"
              className="border-slate-700 hover:bg-slate-800"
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
          <Alert variant="destructive" className="mb-6 bg-red-500/10 border-red-500/30">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-red-200">{error}</AlertDescription>
          </Alert>
        )}

        {/* Tracker Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Meals */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 hover:border-orange-500/50 transition">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-orange-500/20 rounded-lg">
                    <Apple className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <CardTitle className="text-white">Meals</CardTitle>
                    <CardDescription>Daily nutrition</CardDescription>
                  </div>
                </div>
                {meals >= 3 && <Check className="w-5 h-5 text-emerald-500" />}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-white">{meals}/3</p>
                  <p className="text-xs text-slate-400">meals tracked</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    className="border-slate-700"
                    onClick={() => setMeals(Math.max(0, meals - 1))}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                    onClick={() => setMeals(Math.min(5, meals + 1))}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (meals / 3) * 100)}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Water */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 hover:border-blue-500/50 transition">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-500/20 rounded-lg">
                    <Droplet className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <CardTitle className="text-white">Water</CardTitle>
                    <CardDescription>Daily hydration</CardDescription>
                  </div>
                </div>
                {water >= 2000 && <Check className="w-5 h-5 text-emerald-500" />}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-white">{water}</p>
                  <p className="text-xs text-slate-400">ml / 2000ml target</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    className="border-slate-700"
                    onClick={() => setWater(Math.max(0, water - 250))}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                    onClick={() => setWater(Math.min(3000, water + 250))}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (water / 2000) * 100)}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Workout */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 hover:border-emerald-500/50 transition">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-3 ${workoutDone ? 'bg-emerald-500/20' : 'bg-slate-700'} rounded-lg`}>
                    <Dumbbell className={`w-6 h-6 ${workoutDone ? 'text-emerald-500' : 'text-slate-500'}`} />
                  </div>
                  <div>
                    <CardTitle className="text-white">Workout</CardTitle>
                    <CardDescription>Daily exercise</CardDescription>
                  </div>
                </div>
                {workoutDone && <Check className="w-5 h-5 text-emerald-500" />}
              </div>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => setWorkoutDone(!workoutDone)}
                className={`w-full h-12 font-semibold rounded-lg transition-all ${
                  workoutDone
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
              >
                {workoutDone ? '✓ Completed Today' : 'Mark as Complete'}
              </Button>
            </CardContent>
          </Card>

          {/* Sleep */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 hover:border-purple-500/50 transition">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-500/20 rounded-lg">
                    <Moon className="w-6 h-6 text-purple-500" />
                  </div>
                  <div>
                    <CardTitle className="text-white">Sleep</CardTitle>
                    <CardDescription>Daily rest</CardDescription>
                  </div>
                </div>
                {sleep >= 7 && <Check className="w-5 h-5 text-emerald-500" />}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-white">{sleep}</p>
                  <p className="text-xs text-slate-400">hours / 7h target</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    className="border-slate-700"
                    onClick={() => setSleep(Math.max(0, sleep - 1))}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                    onClick={() => setSleep(Math.min(12, sleep + 1))}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (sleep / 7) * 100)}%` }}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Summary & Save */}
        <div className="space-y-4">
          {completedAll && (
            <Alert className="border-emerald-500/30 bg-emerald-500/10">
              <Check className="h-4 w-4 text-emerald-500" />
              <AlertDescription className="text-emerald-200">
                🎉 Amazing! You've completed all your daily goals today!
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            <Button
              onClick={saveHabit}
              disabled={saving}
              className="flex-1 h-12 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 font-semibold rounded-lg"
            >
              {saving ? "Saving..." : "Save Progress"}
            </Button>
            <Button
              variant="outline"
              className="h-12 border-slate-700 px-8"
              onClick={async () => {
                await saveHabit();
                router.push("/dashboard");
              }}
            >
              Done
            </Button>
          </div>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-base text-white">Today's Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Meals:</span>
                <span className="text-white font-medium">{meals}/3 {meals >= 3 ? '✓' : ''}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Water:</span>
                <span className="text-white font-medium">{water}ml {water >= 2000 ? '✓' : ''}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Workout:</span>
                <span className="text-white font-medium">{workoutDone ? 'Done ✓' : 'Pending'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Sleep:</span>
                <span className="text-white font-medium">{sleep}h {sleep >= 7 ? '✓' : ''}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
