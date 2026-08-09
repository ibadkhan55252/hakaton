import { describe, expect, it } from "vitest";
import { computeBmr, computeCalorieTarget, defaultDaysPerWeek } from "./calories.js";

describe("computeBmr", () => {
  it("computes male BMR", () => {
    const bmr = computeBmr({ sex: "male", weightKg: 80, heightCm: 180, age: 30 });
    expect(bmr).toBeCloseTo(1780, 0);
  });

  it("computes female BMR", () => {
    const bmr = computeBmr({ sex: "female", weightKg: 65, heightCm: 165, age: 28 });
    expect(bmr).toBeCloseTo(1380, 0);
  });
});

describe("computeCalorieTarget", () => {
  it("applies activity multiplier and weight-loss deficit", () => {
    const result = computeCalorieTarget({
      profile: {
        sex: "male",
        weightKg: 82,
        heightCm: 178,
        age: 28,
        activityLevel: "moderate",
      },
      goal: "weight_loss",
    });
    expect(result.calorieTarget).toBeGreaterThan(1500);
    expect(result.calorieTarget).toBeLessThan(3500);
    expect(result.proteinMinG).toBe(Math.round(82 * 1.6));
    expect(result.proteinMaxG).toBe(Math.round(82 * 2.2));
  });

  it("adds surplus for muscle gain", () => {
    const maintenance = computeCalorieTarget({
      profile: {
        sex: "female",
        weightKg: 60,
        heightCm: 165,
        age: 25,
        activityLevel: "light",
      },
      goal: "maintenance",
    });
    const gain = computeCalorieTarget({
      profile: {
        sex: "female",
        weightKg: 60,
        heightCm: 165,
        age: 25,
        activityLevel: "light",
      },
      goal: "muscle_gain",
    });
    expect(gain.calorieTarget - maintenance.calorieTarget).toBe(300);
  });
});

describe("defaultDaysPerWeek", () => {
  it("scales with activity", () => {
    expect(defaultDaysPerWeek("sedentary")).toBe(3);
    expect(defaultDaysPerWeek("active")).toBe(6);
  });
});
