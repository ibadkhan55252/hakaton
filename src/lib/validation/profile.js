/**
 * Zod schemas for onboarding / profile updates.
 * Shared by the onboarding wizard (client) and /api/profile (server).
 */
import { z } from "zod";

export const GOALS = ["weight_loss", "muscle_gain", "maintenance"];
export const SEXES = ["male", "female"];
export const ACTIVITY_LEVELS = ["sedentary", "light", "moderate", "active"];
export const EQUIPMENT_TYPES = ["home", "gym"];

export const ALLERGY_OPTIONS = ["peanuts", "dairy", "gluten", "shellfish", "eggs", "soy"];
export const DIET_PREF_OPTIONS = ["high_protein", "vegetarian", "vegan", "keto", "low_carb", "balanced"];

export const profileSchema = z.object({
  age: z.coerce
    .number()
    .int("Age must be a whole number")
    .min(13, "Age must be at least 13")
    .max(100, "Age must be at most 100"),
  sex: z.enum(SEXES, { error: "Choose your sex" }),
  heightCm: z.coerce
    .number()
    .min(100, "Height must be 100–250 cm")
    .max(250, "Height must be 100–250 cm"),
  weightKg: z.coerce
    .number()
    .min(30, "Weight must be 30–300 kg")
    .max(300, "Weight must be 30–300 kg"),
  allergies: z.array(z.string().trim().min(1)).default([]),
  dietaryPrefs: z.array(z.string().trim().min(1)).default([]),
  activityLevel: z.enum(ACTIVITY_LEVELS, { error: "Choose an activity level" }),
  equipment: z.enum(EQUIPMENT_TYPES, { error: "Choose your equipment" }),
});

export const onboardingSchema = z.object({
  goal: z.enum(GOALS, { error: "Choose a goal" }),
  profile: profileSchema,
});
