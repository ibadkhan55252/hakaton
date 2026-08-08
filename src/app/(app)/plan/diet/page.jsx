"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

export default function DietPlanPage() {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/plans/active")
      .then((res) => res.json())
      .then((data) => {
        if (data.data?.diet) {
          setPlan(data.data.diet);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6">
        <Skeleton className="h-10 w-32 mb-4" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6">
        <Button asChild variant="ghost" className="mb-6">
          <Link href="/plan">
            <ArrowLeft className="size-4 mr-2" />
            Back to Plans
          </Link>
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>No Diet Plan Yet</CardTitle>
            <CardDescription>Generate your personalized diet plan</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Your AI coach will create a customized diet plan based on your goals, preferences,
              and allergies.
            </p>
            <Button asChild>
              <Link href="/plan">
                <Sparkles className="size-4 mr-2" />
                Generate Diet Plan
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const content = plan.content;

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" className="mb-6">
        <Link href="/plan">
          <ArrowLeft className="size-4 mr-2" />
          Back to Plans
        </Link>
      </Button>

      <div className="mb-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Your Diet Plan</h1>
            <p className="mt-2 text-muted-foreground">
              {content?.days?.length ?? 0} days of meals with macro tracking
            </p>
          </div>
          <Badge>{plan.source === "ai" ? "AI Generated" : "Coach Assigned"}</Badge>
        </div>
      </div>

      <div className="grid gap-4 mb-6 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Daily Target</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{content?.dailyCalories}</p>
            <p className="text-xs text-muted-foreground">calories</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Protein</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{content?.macros?.proteinG}g</p>
            <p className="text-xs text-muted-foreground">per day</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Notes</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground truncate">{content?.notes || "—"}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Meal Plan</CardTitle>
          <CardDescription>Tap each day to see detailed meals and macros</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="day-0" className="w-full">
            <TabsList className="grid w-full grid-cols-7 mb-6">
              {content?.days?.map((day, i) => {
                const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
                const dayIndex = (day.day - 1) % 7;
                return (
                  <TabsTrigger key={i} value={`day-${i}`} className="text-xs">
                    {dayNames[dayIndex] || `Day ${i + 1}`}
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {content?.days?.map((day, i) => (
              <TabsContent key={i} value={`day-${i}`} className="mt-4">
                <div className="space-y-4">
                  {day.meals?.map((meal, mIdx) => (
                    <Card key={mIdx} className="bg-muted/50">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">{meal.name}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {meal.items?.map((item, iIdx) => (
                            <div key={iIdx} className="flex justify-between text-sm">
                              <span className="text-muted-foreground">
                                {item.food} ({item.quantity})
                              </span>
                              <span className="font-medium">{item.calories} cal</span>
                            </div>
                          ))}
                          <div className="border-t pt-2 flex justify-between font-medium">
                            <span>Total</span>
                            <span>{meal.totalCalories || 0} cal</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <Alert className="mt-8 bg-amber-50/50 text-amber-950 border-amber-200 dark:bg-amber-950/20 dark:text-amber-100 dark:border-amber-900/50">
        <AlertDescription>
          <strong>Medical Disclaimer:</strong> This AI-generated plan is not medical advice.
          Consult a healthcare provider or registered dietitian before making major dietary changes.
        </AlertDescription>
      </Alert>
    </div>
  );
}
