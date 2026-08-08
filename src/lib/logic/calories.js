/** @typedef {"sedentary"|"light"|"moderate"|"active"} ActivityLevel */
/** @typedef {"weight_loss"|"weight_gain"|"muscle_gain"|"maintenance"} Goal */

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
};

const GOAL_ADJUSTMENTS = {
  weight_loss: -500,
  weight_gain: 500,
  muscle_gain: 300,
  maintenance: 0,
};

/**
 * Mifflin-St Jeor BMR.
 * @param {{ sex: "male"|"female", weightKg: number, heightCm: number, age: number }} profile
 * @returns {number}
 */
export function computeBmr({ sex, weightKg, heightCm, age }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "male" ? base + 5 : base - 161;
}

/**
 * Daily calorie target + protein hint range for prompts.
 * @param {{ profile: { sex: string, weightKg: number, heightCm: number, age: number, activityLevel: ActivityLevel }, goal: Goal }} user
 * @returns {{ calorieTarget: number, proteinMinG: number, proteinMaxG: number, proteinRange: string }}
 */
export function computeCalorieTarget(user) {
  const { profile, goal } = user;
  const bmr = computeBmr(profile);
  const multiplier = ACTIVITY_MULTIPLIERS[profile.activityLevel] ?? 1.2;
  const tdee = bmr * multiplier;
  const adjustment = GOAL_ADJUSTMENTS[goal] ?? 0;
  const calorieTarget = Math.round(tdee + adjustment);
  const proteinMinG = Math.round(profile.weightKg * 1.6);
  const proteinMaxG = Math.round(profile.weightKg * 2.2);

  return {
    calorieTarget,
    proteinMinG,
    proteinMaxG,
    proteinRange: `${proteinMinG}-${proteinMaxG}`,
  };
}

/**
 * Training days per week heuristic for workout prompts.
 * @param {ActivityLevel} activityLevel
 * @returns {number}
 */
export function defaultDaysPerWeek(activityLevel) {
  const map = { sedentary: 3, light: 4, moderate: 5, active: 6 };
  return map[activityLevel] ?? 4;
}
