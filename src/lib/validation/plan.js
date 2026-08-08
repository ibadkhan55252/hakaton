/**
 * Zod schemas for AI-generated plan content.
 * Shared by generation (server) and plan display validation.
 * All fields must be non-optional for OpenAI strict mode.
 */
import { z } from "zod";

const mealItemSchema = z.object({
  food: z.string().min(1).describe("Food name"),
  quantity: z.string().min(1).describe("Serving size"),
  calories: z.number().describe("Calorie count"),
  proteinG: z.number().describe("Protein grams"),
  carbsG: z.number().describe("Carbs grams"),
  fatG: z.number().describe("Fat grams"),
});

const mealSchema = z.object({
  name: z.string().min(1).describe("Meal name"),
  items: z.array(mealItemSchema).min(1).describe("Food items in this meal"),
  totalCalories: z.number().describe("Total calories in this meal"),
});

const dietDaySchema = z.object({
  day: z.number().int().min(1).max(7).describe("Day number 1-7"),
  meals: z.array(mealSchema).min(1).describe("Meals for this day"),
});

export const dietPlanContentSchema = z.object({
  dailyCalories: z.number().describe("Daily calorie target"),
  macros: z.object({
    proteinG: z.number().describe("Protein in grams"),
    carbsG: z.number().describe("Carbs in grams"),
    fatG: z.number().describe("Fat in grams"),
  }).describe("Macro targets"),
  days: z.array(dietDaySchema).length(7).describe("7 days of meal plans"),
  allergyExclusions: z.array(z.string()).describe("List of allergen exclusions applied"),
  notes: z.string().describe("General nutritional notes and tips"),
});

const exerciseSchema = z.object({
  name: z.string().min(1).describe("Exercise name"),
  sets: z.number().int().min(1).describe("Number of sets"),
  reps: z.string().min(1).describe("Reps or duration"),
  restSec: z.number().int().min(0).describe("Rest time in seconds"),
  notes: z.string().describe("Form cues or substitutions"),
});

const workoutDaySchema = z.object({
  day: z.number().int().min(1).describe("Day number (1-7)"),
  focus: z.string().min(1).describe("Muscle group or focus area"),
  exercises: z.array(exerciseSchema).min(1).describe("Exercises for this day"),
});

export const workoutPlanContentSchema = z.object({
  split: z.enum(["push_pull_legs", "upper_lower", "full_body"]).describe("Training split type"),
  daysPerWeek: z.number().int().min(1).max(7).describe("Training frequency"),
  days: z.array(workoutDaySchema).min(1).describe("Workout days for the week"),
  progressionNote: z.string().min(1).describe("Progression strategy and tips"),
});

export const generatePlanSchema = z.object({
  type: z.enum(["diet", "workout"]),
});

/** @param {"diet"|"workout"} type */
export function planContentSchema(type) {
  return type === "diet" ? dietPlanContentSchema : workoutPlanContentSchema;
}
