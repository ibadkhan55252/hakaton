"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

export default function WorkoutPlanPage() {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/plans/active")
      .then((res) => res.json())
      .then((data) => {
        if (data.data?.workout) {
          setPlan(data.data.workout);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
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
            <CardTitle>No Workout Plan Yet</CardTitle>
            <CardDescription>Generate your personalized workout plan</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Your AI coach will create a customized workout plan based on your goals, equipment,
              and experience level.
            </p>
            <Button asChild>
              <Link href="/plan">
                <Sparkles className="size-4 mr-2" />
                Generate Workout Plan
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
            <h1 className="text-3xl font-bold tracking-tight">Your Workout Plan</h1>
            <p className="mt-2 text-muted-foreground">
              {content?.daysPerWeek ?? 0} days per week • {content?.split?.replace(/_/g, " ") || "Custom split"}
            </p>
          </div>
          <Badge>{plan.source === "ai" ? "AI Generated" : "Coach Assigned"}</Badge>
        </div>
      </div>

      <div className="grid gap-4 mb-6 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Training Frequency</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{content?.daysPerWeek}</p>
            <p className="text-xs text-muted-foreground">days per week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Split Type</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-bold capitalize">{content?.split?.replace(/_/g, " ")}</p>
            <p className="text-xs text-muted-foreground">Training structure</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Schedule</CardTitle>
          <CardDescription>Tap each day to see exercises and details</CardDescription>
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
                  <div className="mb-4">
                    <h3 className="font-semibold capitalize">{day.focus || `Day ${i + 1}`}</h3>
                    <p className="text-sm text-muted-foreground">Focus area and exercises</p>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Exercise</TableHead>
                        <TableHead className="text-center">Sets</TableHead>
                        <TableHead className="text-center">Reps</TableHead>
                        <TableHead className="text-center">Rest</TableHead>
                        <TableHead>Notes</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {day.exercises?.map((exercise, eIdx) => (
                        <TableRow key={eIdx}>
                          <TableCell className="font-medium">{exercise.name}</TableCell>
                          <TableCell className="text-center">{exercise.sets}</TableCell>
                          <TableCell className="text-center">{exercise.reps}</TableCell>
                          <TableCell className="text-center">{exercise.restSec}s</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {exercise.notes || "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {content?.progressionNote && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Progression Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{content.progressionNote}</p>
          </CardContent>
        </Card>
      )}

      <Alert className="mt-8 bg-amber-50/50 text-amber-950 border-amber-200 dark:bg-amber-950/20 dark:text-amber-100 dark:border-amber-900/50">
        <AlertDescription>
          <strong>Medical Disclaimer:</strong> This AI-generated plan is not medical advice.
          Stop immediately if you experience pain or discomfort, and consult a healthcare provider.
        </AlertDescription>
      </Alert>
    </div>
  );
}
