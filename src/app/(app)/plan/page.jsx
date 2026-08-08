"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Loader2,
  RefreshCw,
  Sparkles,
  Salad,
  Dumbbell,
  AlertCircle,
  ExternalLink,
  Edit2,
  Trash2,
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
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const SOURCE_LABELS = {
  ai: "AI-generated",
  admin: "Coach-assigned",
  template: "Template",
};

export default function PlanPage() {
  const [plans, setPlans] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPlans();
  }, []);

  async function fetchPlans() {
    try {
      const res = await fetch("/api/plans/active");
      if (!res.ok) throw new Error("Failed to fetch plans");
      const data = await res.json();
      setPlans(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function generatePlan(type) {
    setGenerating(type);
    try {
      const res = await fetch("/api/plans/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      if (!res.ok) throw new Error("Generation failed");
      setError("");
      await fetchPlans();
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(null);
    }
  }

  async function deletePlan(type) {
    if (!confirm(`Delete your ${type} plan?`)) return;
    try {
      const res = await fetch(`/api/plans/active?type=${type}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      await fetchPlans();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl space-y-8">
          <Skeleton className="h-12 w-64" />
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-96" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const dietPlan = plans?.diet;
  const workoutPlan = plans?.workout;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-white">Your Plans</h1>
          <p className="text-slate-400 mt-2">AI-generated fitness and nutrition plans tailored to you</p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6 bg-red-500/10 border-red-500/30">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-red-200">{error}</AlertDescription>
          </Alert>
        )}

        {/* Plans Grid */}
        <div className="grid gap-8 md:grid-cols-2 mb-8">
          {/* Diet Plan */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-orange-500/20 rounded-lg">
                    <Salad className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <CardTitle className="text-white">Diet Plan</CardTitle>
                    <CardDescription>Nutrition guidance</CardDescription>
                  </div>
                </div>
                {dietPlan && (
                  <Badge variant="secondary" className="bg-orange-500/20 text-orange-400 border-orange-500/30">
                    {SOURCE_LABELS[dietPlan.source] || "Active"}
                  </Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="flex-1 space-y-6">
              {dietPlan ? (
                <>
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-lg bg-slate-800 p-3 text-center">
                        <p className="text-2xl font-bold text-orange-400">
                          {dietPlan.content?.dailyCalories || 2000}
                        </p>
                        <p className="text-xs text-slate-400">Daily Calories</p>
                      </div>
                      <div className="rounded-lg bg-slate-800 p-3 text-center">
                        <p className="text-2xl font-bold text-red-400">
                          {dietPlan.content?.macros?.proteinG || 150}g
                        </p>
                        <p className="text-xs text-slate-400">Protein</p>
                      </div>
                      <div className="rounded-lg bg-slate-800 p-3 text-center">
                        <p className="text-2xl font-bold text-blue-400">
                          {dietPlan.content?.macros?.carbsG || 200}g
                        </p>
                        <p className="text-xs text-slate-400">Carbs</p>
                      </div>
                    </div>

                    {dietPlan.content?.notes && (
                      <div className="rounded-lg bg-slate-800 p-4">
                        <p className="text-sm text-slate-300">{dietPlan.content.notes}</p>
                      </div>
                    )}

                    {dietPlan.content?.allergyExclusions && dietPlan.content.allergyExclusions.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-slate-300 mb-2">Allergies Excluded:</p>
                        <div className="flex flex-wrap gap-2">
                          {dietPlan.content.allergyExclusions.map((allergy, i) => (
                            <Badge key={i} variant="outline" className="bg-slate-800 border-slate-700">
                              {allergy}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button asChild className="flex-1 bg-orange-500 hover:bg-orange-600">
                      <Link href="/plan/diet">View Details</Link>
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      className="border-slate-700 hover:bg-slate-700"
                      onClick={() => deletePlan("diet")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-4 flex-1 flex flex-col justify-center">
                  <p className="text-slate-400 text-center">No diet plan yet</p>
                  <Button
                    onClick={() => generatePlan("diet")}
                    disabled={generating === "diet"}
                    className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                  >
                    {generating === "diet" && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {generating === "diet" ? "Generating..." : "Generate Diet Plan"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Workout Plan */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-500/20 rounded-lg">
                    <Dumbbell className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <CardTitle className="text-white">Workout Plan</CardTitle>
                    <CardDescription>Training program</CardDescription>
                  </div>
                </div>
                {workoutPlan && (
                  <Badge variant="secondary" className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                    {SOURCE_LABELS[workoutPlan.source] || "Active"}
                  </Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="flex-1 space-y-6">
              {workoutPlan ? (
                <>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-lg bg-slate-800 p-3 text-center">
                        <p className="text-2xl font-bold text-blue-400">
                          {workoutPlan.content?.daysPerWeek || 4}
                        </p>
                        <p className="text-xs text-slate-400">Days/Week</p>
                      </div>
                      <div className="rounded-lg bg-slate-800 p-3 text-center">
                        <p className="text-2xl font-bold text-purple-400">
                          {workoutPlan.content?.split?.replace(/_/g, " ") || "Full Body"}
                        </p>
                        <p className="text-xs text-slate-400">Split Type</p>
                      </div>
                    </div>

                    {workoutPlan.content?.days && (
                      <div className="space-y-2">
                        <p className="text-sm font-semibold text-slate-300">Training Schedule:</p>
                        <div className="space-y-1 text-sm">
                          {workoutPlan.content.days.slice(0, 3).map((day, i) => (
                            <div key={i} className="flex items-center gap-2 text-slate-400">
                              <span className="text-blue-400">Day {i + 1}:</span>
                              <span>{day.focus?.replace(/_/g, " ")}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {workoutPlan.content?.notes && (
                      <div className="rounded-lg bg-slate-800 p-4">
                        <p className="text-sm text-slate-300">{workoutPlan.content.notes}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button asChild className="flex-1 bg-blue-500 hover:bg-blue-600">
                      <Link href="/plan/workout">View Details</Link>
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      className="border-slate-700 hover:bg-slate-700"
                      onClick={() => deletePlan("workout")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-4 flex-1 flex flex-col justify-center">
                  <p className="text-slate-400 text-center">No workout plan yet</p>
                  <Button
                    onClick={() => generatePlan("workout")}
                    disabled={generating === "workout"}
                    className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                  >
                    {generating === "workout" && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {generating === "workout" ? "Generating..." : "Generate Workout Plan"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Regenerate All */}
        {dietPlan && workoutPlan && (
          <Card className="bg-slate-800/50 border-slate-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white">Want to update your plans?</p>
                  <p className="text-sm text-slate-400 mt-1">
                    Our AI will regenerate personalized plans based on your latest profile
                  </p>
                </div>
                <Button
                  onClick={() => {
                    if (confirm("Regenerate both plans?")) {
                      generatePlan("diet");
                      generatePlan("workout");
                    }
                  }}
                  disabled={generating}
                  className="bg-gradient-to-r from-orange-500 to-blue-500 hover:from-orange-600 hover:to-blue-600"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Regenerate Plans
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
