"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

export default function TrackerPage() {
  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Daily Tracker</h1>
        <p className="mt-2 text-muted-foreground">
          Log your meals, water intake, workouts, and sleep to build your streak.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Coming in Phase 4</CardTitle>
          <CardDescription>
            Daily habit tracking with streaks, consistency metrics, and smart notifications.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Badge>Under Development</Badge>
        </CardContent>
      </Card>

      <Alert className="mt-8 bg-amber-50/50 text-amber-950 border-amber-200 dark:bg-amber-950/20 dark:text-amber-100 dark:border-amber-900/50">
        <AlertDescription>
          <strong>Note:</strong> The tracker will help you log daily habits and build consistency
          streaks based on your plans.
        </AlertDescription>
      </Alert>
    </div>
  );
}
