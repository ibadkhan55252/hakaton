"use client";

import { useEffect, useState } from "react";
import {
  Loader2,
  RefreshCw,
  Sparkles,
  Salad,
  Dumbbell,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";

const SOURCE_LABELS = {
  ai: "AI-generated",
  admin: "Coach-assigned",
  template: "Template",
};

function SourceBadge({ source }) {
  return (
    <Badge variant={source === "admin" ? "default" : "secondary"}>
      {SOURCE_LABELS[source] ?? source}
    </Badge>
  );
}

function MacroPill({ label, value, unit = "g" }) {
  return (
    <div className="rounded-xl bg-muted/60 px-3 py-2 text-center">
      <p className="font-heading text-lg font-semibold tabular-nums">
        {value}
        <span className="text-xs font-normal text-muted-foreground">{unit}</span>
      </p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function DietPlanView({ plan }) {
  const [day, setDay] = useState("1");
  const content = plan.content;
  const selected = content.days.find((d) => String(d.day) === day) ?? content.days[0];

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Daily target</p>
          <p className="font-heading text-2xl font-bold tabular-nums">
            {content.dailyCalories.toLocaleString()} kcal
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <MacroPill label="Protein" value={content.macros.proteinG} />
          <MacroPill label="Carbs" value={content.macros.carbsG} />
          <MacroPill label="Fat" value={content.macros.fatG} />
        </div>
      </div>

      <Tabs value={day} onValueChange={setDay}>
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-transparent p-0">
          {content.days.map((d) => (
            <TabsTrigger
              key={d.day}
              value={String(d.day)}
              className="rounded-full border px-3 py-1 data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              Day {d.day}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={String(selected.day)} className="mt-4 grid gap-4">
          {selected.meals.map((meal) => (
            <Card key={meal.name}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-heading text-lg capitalize">{meal.name}</CardTitle>
                  <Badge variant="outline">{meal.totalCalories} kcal</Badge>
                </div>
              </CardHeader>
              <CardContent className="grid gap-2">
                {meal.items.map((item, i) => (
                  <div
                    key={`${item.food}-${i}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm"
                  >
                    <div>
                      <p className="font-medium">{item.food}</p>
                      <p className="text-xs text-muted-foreground">{item.quantity}</p>
                    </div>
                    <div className="flex gap-3 text-xs tabular-nums text-muted-foreground">
                      <span>{item.calories} kcal</span>
                      <span>P {item.proteinG}g</span>
                      <span>C {item.carbsG}g</span>
                      <span>F {item.fatG}g</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>

      {content.notes && (
        <Alert>
          <AlertDescription>{content.notes}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}

function WorkoutPlanView({ plan }) {
  const content = plan.content;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Badge className="capitalize">{content.split.replace(/_/g, " ")}</Badge>
        <Badge variant="outline">{content.daysPerWeek} days / week</Badge>
      </div>

      <div className="grid gap-4">
        {content.days.map((day) => (
          <Card key={day.day}>
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-lg">
                Day {day.day} — {day.focus}
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Exercise</TableHead>
                    <TableHead className="text-right">Sets</TableHead>
                    <TableHead className="text-right">Reps</TableHead>
                    <TableHead className="text-right">Rest</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {day.exercises.map((ex) => (
                    <TableRow key={ex.name}>
                      <TableCell>
                        <p className="font-medium">{ex.name}</p>
                        {ex.notes && (
                          <p className="text-xs text-muted-foreground">{ex.notes}</p>
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{ex.sets}</TableCell>
                      <TableCell className="text-right">{ex.reps}</TableCell>
                      <TableCell className="text-right tabular-nums">{ex.restSec}s</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>

      {content.progressionNote && (
        <Alert>
          <AlertDescription>
            <span className="font-medium">Progression: </span>
            {content.progressionNote}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

function EmptyPlan({ type, onGenerate, generating }) {
  const isDiet = type === "diet";
  const Icon = isDiet ? Salad : Dumbbell;
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="size-7" aria-hidden="true" />
        </span>
        <div className="grid max-w-sm gap-1.5">
          <h3 className="font-heading text-xl font-semibold">
            No {isDiet ? "diet" : "workout"} plan yet
          </h3>
          <p className="text-sm text-muted-foreground">
            Generate a personalized 7-day {isDiet ? "meal plan with macros" : "training split"} from
            your profile. Requires an AI API key in .env.local.
          </p>
        </div>
        <Button size="lg" onClick={() => onGenerate(type)} disabled={generating}>
          {generating ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="size-4" aria-hidden="true" />
          )}
          Generate {isDiet ? "diet" : "workout"} plan
        </Button>
      </CardContent>
    </Card>
  );
}

export default function PlanPage() {
  const [plans, setPlans] = useState({ diet: null, workout: null });
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function loadPlans() {
      try {
        setError(null);
        const res = await fetch("/api/plans/active");
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Could not load plans");
        if (mounted) setPlans(body.data);
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadPlans();
    return () => {
      mounted = false;
    };
  }, []);

  async function handleGenerate(type) {
    setGenerating(type);
    setError(null);
    try {
      const res = await fetch("/api/plans/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Generation failed");
      setPlans((prev) => ({ ...prev, [type]: body.data.plan }));
      toast.success(`${type === "diet" ? "Diet" : "Workout"} plan generated`);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setGenerating(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">Your plans</h1>
          <p className="mt-1 text-muted-foreground">
            AI-built diet and workout plans tailored to your goal and profile.
          </p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Alert className="mb-6 border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
        <AlertDescription>
          AI-generated guidance — not medical advice. Consult a professional before making major
          changes to your diet or exercise routine.
        </AlertDescription>
      </Alert>

      {loading ? (
        <div className="grid gap-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <Tabs defaultValue="diet" className="grid gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <TabsList>
              <TabsTrigger value="diet" className="gap-1.5">
                <Salad className="size-4" aria-hidden="true" />
                Diet
              </TabsTrigger>
              <TabsTrigger value="workout" className="gap-1.5">
                <Dumbbell className="size-4" aria-hidden="true" />
                Workout
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="diet" className="mt-0 grid gap-4">
            {plans.diet ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <SourceBadge source={plans.diet.source} />
                    {plans.diet.model && (
                      <span className="text-xs text-muted-foreground">{plans.diet.model}</span>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleGenerate("diet")}
                    disabled={generating === "diet"}
                  >
                    {generating === "diet" ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <RefreshCw className="size-4" aria-hidden="true" />
                    )}
                    Regenerate
                  </Button>
                </div>
                <Separator />
                <DietPlanView plan={plans.diet} />
              </>
            ) : (
              <EmptyPlan type="diet" onGenerate={handleGenerate} generating={generating === "diet"} />
            )}
          </TabsContent>

          <TabsContent value="workout" className="mt-0 grid gap-4">
            {plans.workout ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <SourceBadge source={plans.workout.source} />
                    {plans.workout.model && (
                      <span className="text-xs text-muted-foreground">{plans.workout.model}</span>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleGenerate("workout")}
                    disabled={generating === "workout"}
                  >
                    {generating === "workout" ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <RefreshCw className="size-4" aria-hidden="true" />
                    )}
                    Regenerate
                  </Button>
                </div>
                <Separator />
                <WorkoutPlanView plan={plans.workout} />
              </>
            ) : (
              <EmptyPlan
                type="workout"
                onGenerate={handleGenerate}
                generating={generating === "workout"}
              />
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
