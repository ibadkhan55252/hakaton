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
      setPlans(data.data);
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
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "Generation failed");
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
      <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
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
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold">Your Plans</h1>
          <p className="text-muted-foreground mt-2">AI-generated fitness and nutrition plans tailored to you</p>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Plans Grid */}
        <div className="grid gap-8 md:grid-cols-2 mb-8">
          {/* Diet Plan */}
          <Card className="shadow-sm hover:shadow-md transition-all duration-200 flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-50 rounded-lg">
                    <Salad className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <CardTitle>Diet Plan</CardTitle>
                    <CardDescription>Nutrition guidance</CardDescription>
                  </div>
                </div>
                {dietPlan && (
                  <Badge variant="secondary" className="bg-amber-50 text-amber-700 border-amber-200">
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
                      <div className="rounded-lg bg-muted p-3 text-center">
                        <p className="text-2xl font-bold text-amber-600">
                          {dietPlan.content?.dailyCalories || 2000}
                        </p>
                        <p className="text-xs text-muted-foreground">Daily Calories</p>
                      </div>
                      <div className="rounded-lg bg-muted p-3 text-center">
                        <p className="text-2xl font-bold text-rose-600">
                          {dietPlan.content?.macros?.proteinG || 150}g
                        </p>
                        <p className="text-xs text-muted-foreground">Protein</p>
                      </div>
                      <div className="rounded-lg bg-muted p-3 text-center">
                        <p className="text-2xl font-bold text-blue-600">
                          {dietPlan.content?.macros?.carbsG || 200}g
                        </p>
                        <p className="text-xs text-muted-foreground">Carbs</p>
                      </div>
                    </div>

                    {dietPlan.content?.notes && (
                      <div className="rounded-lg bg-muted p-4">
                        <p className="text-sm text-foreground">{dietPlan.content.notes}</p>
                      </div>
                    )}

                    {dietPlan.content?.allergyExclusions && dietPlan.content.allergyExclusions.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-foreground mb-2">Allergies Excluded:</p>
                        <div className="flex flex-wrap gap-2">
                          {dietPlan.content.allergyExclusions.map((allergy, i) => (
                            <Badge key={i} variant="outline">
                              {allergy}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button asChild className="flex-1 h-10 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02]">
                      <Link href="/plan/diet">View Details</Link>
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-10 w-10 rounded-lg hover:bg-destructive/10 hover:text-destructive hover:border-destructive/40"
                      onClick={() => deletePlan("diet")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-4 flex-1 flex flex-col justify-center">
                  <p className="text-muted-foreground text-center">No diet plan yet</p>
                  <Button
                    onClick={() => generatePlan("diet")}
                    disabled={generating === "diet"}
                    className="w-full h-11 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {generating === "diet" && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {generating === "diet" ? "Generating..." : "Generate Diet Plan"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Workout Plan */}
          <Card className="shadow-sm hover:shadow-md transition-all duration-200 flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <Dumbbell className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle>Workout Plan</CardTitle>
                    <CardDescription>Training program</CardDescription>
                  </div>
                </div>
                {workoutPlan && (
                  <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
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
                      <div className="rounded-lg bg-muted p-3 text-center">
                        <p className="text-2xl font-bold text-blue-600">
                          {workoutPlan.content?.daysPerWeek || 4}
                        </p>
                        <p className="text-xs text-muted-foreground">Days/Week</p>
                      </div>
                      <div className="rounded-lg bg-muted p-3 text-center">
                        <p className="text-2xl font-bold text-blue-600">
                          {workoutPlan.content?.split?.replace(/_/g, " ") || "Full Body"}
                        </p>
                        <p className="text-xs text-muted-foreground">Split Type</p>
                      </div>
                    </div>

                    {workoutPlan.content?.days && (
                      <div className="space-y-2">
                        <p className="text-sm font-semibold text-foreground">Training Schedule:</p>
                        <div className="space-y-1 text-sm">
                          {workoutPlan.content.days.slice(0, 3).map((day, i) => (
                            <div key={i} className="flex items-center gap-2 text-muted-foreground">
                              <span className="text-blue-600">Day {i + 1}:</span>
                              <span>{day.focus?.replace(/_/g, " ")}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {workoutPlan.content?.notes && (
                      <div className="rounded-lg bg-muted p-4">
                        <p className="text-sm text-foreground">{workoutPlan.content.notes}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button asChild className="flex-1 h-10 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02]">
                      <Link href="/plan/workout">View Details</Link>
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      className="h-10 w-10 rounded-lg hover:bg-destructive/10 hover:text-destructive hover:border-destructive/40"
                      onClick={() => deletePlan("workout")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-4 flex-1 flex flex-col justify-center">
                  <p className="text-muted-foreground text-center">No workout plan yet</p>
                  <Button
                    onClick={() => generatePlan("workout")}
                    disabled={generating === "workout"}
                    className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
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
          <Card className="shadow-sm hover:shadow-md transition-all duration-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Want to update your plans?</p>
                  <p className="text-sm text-muted-foreground mt-1">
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
                  className="h-11 px-6 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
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
