"use client";

import { useState } from "react";
import {
  Scale,
  Dumbbell,
  HeartPulse,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Check,
  Plus,
  PartyPopper,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  GOALS,
  SEXES,
  ACTIVITY_LEVELS,
  EQUIPMENT_TYPES,
  ALLERGY_OPTIONS,
  DIET_PREF_OPTIONS,
  onboardingSchema,
  profileSchema,
} from "@/lib/validation/profile";

const STEP_LABELS = ["Goal", "Stats", "Lifestyle", "Diet"];

const GOAL_META = {
  weight_loss: { icon: Scale, title: "Lose fat", caption: "Calorie-smart plan to drop body fat steadily." },
  muscle_gain: { icon: Dumbbell, title: "Build muscle", caption: "Progressive strength training with a surplus." },
  maintenance: { icon: HeartPulse, title: "Stay healthy", caption: "Balanced habits to keep you feeling great." },
};

const ACTIVITY_META = {
  sedentary: { title: "Sedentary", caption: "Desk job, little daily movement" },
  light: { title: "Lightly active", caption: "1–3 workouts per week" },
  moderate: { title: "Moderately active", caption: "3–5 workouts per week" },
  active: { title: "Very active", caption: "6–7 hard workouts per week" },
};

const EQUIPMENT_META = {
  home: { title: "Home", caption: "Bodyweight + dumbbells" },
  gym: { title: "Gym", caption: "Full machines & free weights" },
};

const initialData = {
  goal: "",
  profile: {
    age: "",
    sex: "",
    heightCm: "",
    weightKg: "",
    activityLevel: "",
    equipment: "",
    allergies: [],
    dietaryPrefs: [],
  },
};

/** Extract a friendly message for the fields this step covers. */
function stepError(step, data) {
  if (step === 0) {
    const r = onboardingSchema.shape.goal.safeParse(data.goal);
    return r.success ? null : r.error.issues[0].message;
  }
  if (step === 3) return null; // chips are always valid
  const picked = profileSchema.pick({
    age: step === 1,
    sex: step === 1,
    heightCm: step === 1,
    weightKg: step === 1,
    activityLevel: step === 2,
    equipment: step === 2,
  });
  const r = picked.safeParse(data.profile);
  return r.success ? null : r.error.issues[0].message;
}

function Chip({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-input bg-background text-foreground hover:border-primary/50 hover:bg-muted"
      }`}
    >
      {label}
    </button>
  );
}

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(initialData);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const [customAllergy, setCustomAllergy] = useState("");
  const [done, setDone] = useState(false);

  const profile = data.profile;
  const setProfile = (patch) => setData((d) => ({ ...d, profile: { ...d.profile, ...patch } }));

  function toggle(arr, value) {
    return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
  }

  function goNext() {
    const err = stepError(step, data);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    if (step < 3) setStep(step + 1);
    else submit();
  }

  async function submit() {
    setPending(true);
    setError(null);
    try {
      const payload = {
        goal: data.goal,
        profile: {
          ...profile,
          age: Number(profile.age),
          heightCm: Number(profile.heightCm),
          weightKg: Number(profile.weightKg),
        },
      };
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Could not save your profile");
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  function addCustomAllergy() {
    const value = customAllergy.trim();
    if (!value) return;
    if (!profile.allergies.includes(value)) setProfile({ allergies: [...profile.allergies, value] });
    setCustomAllergy("");
  }

  if (done) {
    return (
      <main className="flex flex-1 items-center justify-center bg-gradient-to-b from-background to-muted/50 px-4 py-16">
        <Card className="w-full max-w-lg border shadow-lg shadow-emerald-950/5">
          <CardContent className="flex flex-col items-center gap-5 py-14 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
              <PartyPopper className="size-8" aria-hidden="true" />
            </span>
            <div className="grid gap-1.5">
              <h1 className="font-heading text-3xl font-bold tracking-tight">You&apos;re all set!</h1>
              <p className="text-muted-foreground">
                Your profile is saved. Now let&apos;s build your AI-powered plan — diet, workout, or both.
              </p>
            </div>
            <Button
              size="lg"
              className="mt-2"
              // Full navigation required: the (app) layout's onboardingComplete
              // prop is cached in the router tree, so router.push("/plan") would
              // re-render the stale layout and the OnboardingGate would bounce
              // the user straight back to the wizard.
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination
              onClick={() => window.location.assign("/plan")}
            >
              Create my AI plan <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-gradient-to-b from-background to-muted/50 px-4 py-16">
      <div className="w-full max-w-xl">
        {/* progress */}
        <div className="mb-8 grid gap-3">
          <div className="flex items-center justify-between">
            <p className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Step {step + 1} of 4 · {STEP_LABELS[step]}
            </p>
            <span className="text-sm text-muted-foreground">{Math.round(((step + 1) / 4) * 100)}%</span>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {STEP_LABELS.map((label, i) => (
              <div
                key={label}
                className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                  i <= step ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </div>

        <Card className="border shadow-lg shadow-emerald-950/5">
          <CardContent className="grid gap-6 p-8">
            {step === 0 && (
              <div className="grid gap-4">
                <div className="grid gap-1.5">
                  <h1 className="font-heading text-3xl font-bold tracking-tight">What&apos;s your goal?</h1>
                  <p className="text-muted-foreground">Your plan will be built around this.</p>
                </div>
                <div className="grid gap-3">
                  {GOALS.map((g) => {
                    const meta = GOAL_META[g];
                    const Icon = meta.icon;
                    const active = data.goal === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setData((d) => ({ ...d, goal: g }))}
                        aria-pressed={active}
                        className={`flex items-center gap-4 rounded-xl border-2 p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                          active
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "border-input hover:border-primary/40 hover:bg-muted/40"
                        }`}
                      >
                        <span
                          className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${
                            active
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <Icon className="size-5" aria-hidden="true" />
                        </span>
                        <span className="grid gap-0.5">
                          <span className="font-semibold">{meta.title}</span>
                          <span className="text-sm text-muted-foreground">{meta.caption}</span>
                        </span>
                        {active && (
                          <Check className="ml-auto size-5 text-primary" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-5">
                <div className="grid gap-1.5">
                  <h1 className="font-heading text-3xl font-bold tracking-tight">Tell us about you</h1>
                  <p className="text-muted-foreground">We use these numbers to calibrate your plan.</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age"
                      type="number"
                      inputMode="numeric"
                      min={13}
                      max={100}
                      placeholder="28"
                      value={profile.age}
                      onChange={(e) => setProfile({ age: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Sex</Label>
                    <RadioGroup
                      className="grid grid-cols-2 gap-2"
                      value={profile.sex}
                      onValueChange={(v) => setProfile({ sex: v })}
                    >
                      {SEXES.map((s) => (
                        <Label
                          key={s}
                          htmlFor={`sex-${s}`}
                          className={`cursor-pointer rounded-lg border-2 px-3 py-2 text-center font-medium capitalize transition-colors ${
                            profile.sex === s
                              ? "border-primary bg-primary/5"
                              : "border-input hover:border-primary/40"
                          }`}
                        >
                          <RadioGroupItem id={`sex-${s}`} value={s} className="sr-only" />
                          {s}
                        </Label>
                      ))}
                    </RadioGroup>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="heightCm">Height (cm)</Label>
                    <Input
                      id="heightCm"
                      type="number"
                      inputMode="numeric"
                      min={100}
                      max={250}
                      placeholder="178"
                      value={profile.heightCm}
                      onChange={(e) => setProfile({ heightCm: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="weightKg">Weight (kg)</Label>
                    <Input
                      id="weightKg"
                      type="number"
                      inputMode="numeric"
                      min={30}
                      max={300}
                      placeholder="82"
                      value={profile.weightKg}
                      onChange={(e) => setProfile({ weightKg: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-5">
                <div className="grid gap-1.5">
                  <h1 className="font-heading text-3xl font-bold tracking-tight">Your lifestyle</h1>
                  <p className="text-muted-foreground">We&apos;ll match intensity to how you live.</p>
                </div>
                <div className="grid gap-2">
                  <Label>Activity level</Label>
                  <RadioGroup
                    className="grid gap-2"
                    value={profile.activityLevel}
                    onValueChange={(v) => setProfile({ activityLevel: v })}
                  >
                    {ACTIVITY_LEVELS.map((a) => {
                      const meta = ACTIVITY_META[a];
                      const active = profile.activityLevel === a;
                      return (
                        <Label
                          key={a}
                          htmlFor={`activity-${a}`}
                          className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 transition-colors ${
                            active ? "border-primary bg-primary/5" : "border-input hover:border-primary/40"
                          }`}
                        >
                          <RadioGroupItem id={`activity-${a}`} value={a} className="sr-only" />
                          <span className="grid gap-0.5">
                            <span className="font-semibold">{meta.title}</span>
                            <span className="text-sm text-muted-foreground">{meta.caption}</span>
                          </span>
                          {active && <Check className="ml-auto size-5 text-primary" aria-hidden="true" />}
                        </Label>
                      );
                    })}
                  </RadioGroup>
                </div>
                <div className="grid gap-2">
                  <Label>Where do you train?</Label>
                  <RadioGroup
                    className="grid grid-cols-2 gap-2"
                    value={profile.equipment}
                    onValueChange={(v) => setProfile({ equipment: v })}
                  >
                    {EQUIPMENT_TYPES.map((e) => {
                      const meta = EQUIPMENT_META[e];
                      const active = profile.equipment === e;
                      return (
                        <Label
                          key={e}
                          htmlFor={`equipment-${e}`}
                          className={`flex cursor-pointer flex-col gap-0.5 rounded-xl border-2 p-4 transition-colors ${
                            active ? "border-primary bg-primary/5" : "border-input hover:border-primary/40"
                          }`}
                        >
                          <RadioGroupItem id={`equipment-${e}`} value={e} className="sr-only" />
                          <span className="font-semibold capitalize">{meta.title}</span>
                          <span className="text-sm text-muted-foreground">{meta.caption}</span>
                        </Label>
                      );
                    })}
                  </RadioGroup>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid gap-5">
                <div className="grid gap-1.5">
                  <h1 className="font-heading text-3xl font-bold tracking-tight">Food matters</h1>
                  <p className="text-muted-foreground">
                    Tell us what to avoid and how you like to eat. Optional — you can change this anytime.
                  </p>
                </div>
                <div className="grid gap-2">
                  <Label>Allergies &amp; intolerances</Label>
                  <div className="flex flex-wrap gap-2">
                    {ALLERGY_OPTIONS.map((a) => (
                      <Chip
                        key={a}
                        label={a}
                        active={profile.allergies.includes(a)}
                        onClick={() => setProfile({ allergies: toggle(profile.allergies, a) })}
                      />
                    ))}
                    {profile.allergies
                      .filter((a) => !ALLERGY_OPTIONS.includes(a))
                      .map((a) => (
                        <Chip
                          key={a}
                          label={a}
                          active
                          onClick={() => setProfile({ allergies: profile.allergies.filter((x) => x !== a) })}
                        />
                      ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      aria-label="Add another allergy"
                      placeholder="Add your own…"
                      value={customAllergy}
                      onChange={(e) => setCustomAllergy(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustomAllergy();
                        }
                      }}
                    />
                    <Button type="button" variant="outline" onClick={addCustomAllergy} aria-label="Add allergy">
                      <Plus className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>Dietary preferences</Label>
                  <div className="flex flex-wrap gap-2">
                    {DIET_PREF_OPTIONS.map((d) => (
                      <Chip
                        key={d}
                        label={d.replace(/_/g, " ")}
                        active={profile.dietaryPrefs.includes(d)}
                        onClick={() => setProfile({ dietaryPrefs: toggle(profile.dietaryPrefs, d) })}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex items-center justify-between gap-3 border-t pt-6">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setError(null);
                  setStep(Math.max(0, step - 1));
                }}
                disabled={step === 0}
              >
                <ArrowLeft className="size-4" aria-hidden="true" /> Back
              </Button>
              <Button type="button" size="lg" onClick={goNext} disabled={pending}>
                {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                {step < 3 ? (
                  <>
                    Continue <ArrowRight className="size-4" aria-hidden="true" />
                  </>
                ) : pending ? (
                  "Saving…"
                ) : (
                  "Finish"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
