/**
 * Mock plan generator for development/testing
 * Used when real AI API is unavailable
 */

const MOCK_DIET = {
  dailyCalories: 2200,
  macros: { proteinG: 165, carbsG: 220, fatG: 73 },
  allergyExclusions: [],
  notes: "Balanced nutrition plan focused on whole foods and sustainable habits.",
  days: [
    {
      day: 1,
      meals: [
        {
          name: "Breakfast",
          items: [
            { food: "Oatmeal", quantity: "80g dry", calories: 300, proteinG: 10, carbsG: 54, fatG: 5 },
            { food: "Banana", quantity: "1 medium", calories: 105, proteinG: 1, carbsG: 27, fatG: 0 },
            { food: "Almonds", quantity: "28g", calories: 160, proteinG: 6, carbsG: 6, fatG: 14 },
          ],
          totalCalories: 565,
        },
        {
          name: "Lunch",
          items: [
            { food: "Grilled chicken breast", quantity: "150g", calories: 250, proteinG: 46, carbsG: 0, fatG: 5 },
            { food: "Brown rice", quantity: "150g cooked", calories: 170, proteinG: 4, carbsG: 36, fatG: 1 },
            { food: "Broccoli", quantity: "150g", calories: 50, proteinG: 4, carbsG: 10, fatG: 0 },
          ],
          totalCalories: 470,
        },
        {
          name: "Dinner",
          items: [
            { food: "Salmon", quantity: "140g", calories: 280, proteinG: 34, carbsG: 0, fatG: 16 },
            { food: "Sweet potato", quantity: "200g", calories: 180, proteinG: 4, carbsG: 41, fatG: 0 },
            { food: "Olive oil", quantity: "1 tbsp", calories: 120, proteinG: 0, carbsG: 0, fatG: 14 },
          ],
          totalCalories: 580,
        },
        {
          name: "Snack",
          items: [
            { food: "Greek yogurt", quantity: "150g", calories: 100, proteinG: 18, carbsG: 7, fatG: 2 },
            { food: "Berries", quantity: "100g", calories: 60, proteinG: 1, carbsG: 14, fatG: 0 },
          ],
          totalCalories: 160,
        },
      ],
    },
    ...Array.from({ length: 6 }, (_, i) => ({
      day: i + 2,
      meals: [
        {
          name: "Breakfast",
          items: [
            { food: "Eggs", quantity: "3 large", calories: 270, proteinG: 18, carbsG: 1, fatG: 21 },
            { food: "Whole wheat toast", quantity: "2 slices", calories: 160, proteinG: 6, carbsG: 28, fatG: 3 },
            { food: "Avocado", quantity: "half", calories: 120, proteinG: 1, carbsG: 6, fatG: 11 },
          ],
          totalCalories: 550,
        },
        {
          name: "Lunch",
          items: [
            { food: "Turkey breast", quantity: "150g", calories: 160, proteinG: 35, carbsG: 0, fatG: 1 },
            { food: "Quinoa", quantity: "150g cooked", calories: 180, proteinG: 7, carbsG: 32, fatG: 3 },
            { food: "Bell peppers", quantity: "150g", calories: 50, proteinG: 2, carbsG: 12, fatG: 0 },
          ],
          totalCalories: 390,
        },
        {
          name: "Dinner",
          items: [
            { food: "Lean beef", quantity: "150g", calories: 300, proteinG: 42, carbsG: 0, fatG: 14 },
            { food: "Basmati rice", quantity: "150g cooked", calories: 190, proteinG: 4, carbsG: 43, fatG: 0 },
            { food: "Asparagus", quantity: "150g", calories: 35, proteinG: 3, carbsG: 6, fatG: 0 },
          ],
          totalCalories: 525,
        },
        {
          name: "Snack",
          items: [
            { food: "Protein shake", quantity: "1 scoop", calories: 120, proteinG: 25, carbsG: 2, fatG: 1 },
          ],
          totalCalories: 120,
        },
      ],
    })),
  ],
};

const MOCK_WORKOUT = {
  split: "upper_lower",
  daysPerWeek: 4,
  progressionNote: "Increase weight by 5 lbs each week when you can complete all reps. Rest 48-72 hours between same-muscle sessions.",
  days: [
    {
      day: 1,
      focus: "Upper Body (Push)",
      exercises: [
        { name: "Bench Press", sets: 4, reps: "6-8", restSec: 180, notes: "Chest to bar, explosive up" },
        { name: "Incline Dumbbell Press", sets: 3, reps: "8-10", restSec: 120, notes: "30 degree angle" },
        { name: "Barbell Rows", sets: 4, reps: "6-8", restSec: 180, notes: "Chest to bar" },
        { name: "Lateral Raises", sets: 3, reps: "10-12", restSec: 90, notes: "Control the weight" },
        { name: "Rope Pushdowns", sets: 3, reps: "12-15", restSec: 60, notes: "Full extension" },
      ],
    },
    {
      day: 2,
      focus: "Lower Body",
      exercises: [
        { name: "Squats", sets: 4, reps: "6-8", restSec: 180, notes: "Depth to parallel or below" },
        { name: "Romanian Deadlifts", sets: 3, reps: "8-10", restSec: 120, notes: "Feel the hamstring stretch" },
        { name: "Leg Press", sets: 3, reps: "8-10", restSec: 120, notes: "Full range of motion" },
        { name: "Leg Curls", sets: 3, reps: "10-12", restSec: 90, notes: "Squeeze at top" },
        { name: "Calf Raises", sets: 4, reps: "12-15", restSec: 60, notes: "Full range, controlled" },
      ],
    },
    {
      day: 3,
      focus: "Upper Body (Pull)",
      exercises: [
        { name: "Deadlifts", sets: 4, reps: "3-5", restSec: 240, notes: "Full body tension, explosive" },
        { name: "Pull-ups", sets: 4, reps: "5-8", restSec: 180, notes: "Chest to bar" },
        { name: "Barbell Rows", sets: 3, reps: "8-10", restSec: 120, notes: "Chest to bar" },
        { name: "Face Pulls", sets: 3, reps: "12-15", restSec: 90, notes: "Shoulder health" },
        { name: "Bicep Curls", sets: 3, reps: "10-12", restSec: 60, notes: "Control eccentric" },
      ],
    },
    {
      day: 4,
      focus: "Lower Body (Accessories)",
      exercises: [
        { name: "Front Squats", sets: 3, reps: "8-10", restSec: 120, notes: "Upright torso" },
        { name: "Walking Lunges", sets: 3, reps: "8 per leg", restSec: 90, notes: "Full range of motion" },
        { name: "Leg Extensions", sets: 3, reps: "10-12", restSec: 90, notes: "Quad focus" },
        { name: "Seated Leg Curls", sets: 3, reps: "10-12", restSec: 90, notes: "Full contraction" },
        { name: "Ab Wheel", sets: 3, reps: "8-12", restSec: 90, notes: "Controlled movement" },
      ],
    },
  ],
};

export function generateMockDietPlan() {
  return {
    ...MOCK_DIET,
  };
}

export function generateMockWorkoutPlan() {
  return {
    ...MOCK_WORKOUT,
  };
}
