/**
 * Fitness score calculation
 * Trailing 28 days, 0-100 scale
 * Formula: 0.4 × habitConsistency + 0.3 × workoutAdherence + 0.2 × progressTrend + 0.1 × engagement
 */

/**
 * Calculate fitness score from user data
 * @param {{ habitLogs: Array, plans: Object, progressEntries: Array, goal: string }} data
 * @returns {number} 0-100
 */
export function calculateFitnessScore(data) {
  const { habitLogs = [], plans = {}, progressEntries = [], goal } = data;

  const today = new Date().toISOString().split("T")[0];
  const twentyEightDaysAgo = new Date(new Date().setDate(new Date().getDate() - 28))
    .toISOString()
    .split("T")[0];

  // Filter to last 28 days
  const recentLogs = habitLogs.filter((log) => log.date >= twentyEightDaysAgo && log.date <= today);
  const recentProgress = progressEntries.filter((p) => p.createdAt && new Date(p.createdAt) >= new Date(twentyEightDaysAgo));

  // 1. Habit Consistency: % of days with completedAll
  const habitConsistency = recentLogs.length > 0
    ? (recentLogs.filter((log) => log.completedAll).length / 28) * 100
    : 0;

  // 2. Workout Adherence: workouts done ÷ scheduled (plan daysPerWeek × 4, cap 100)
  const workoutAdherence = calculateWorkoutAdherence(recentLogs, plans);

  // 3. Progress Trend: weight moving toward goal (0-100)
  const progressTrend = calculateProgressTrend(recentProgress, goal);

  // 4. Engagement: % of days with any log or chat
  const engagement = (recentLogs.length / 28) * 100;

  // Weighted average
  const score = Math.round(
    0.4 * habitConsistency + 0.3 * workoutAdherence + 0.2 * progressTrend + 0.1 * engagement
  );

  return Math.max(0, Math.min(100, score));
}

/**
 * Workout adherence: workouts done ÷ scheduled
 * @param {Array} habitLogs
 * @param {Object} plans — { workout: { content: { daysPerWeek } } }
 * @returns {number} 0-100
 */
function calculateWorkoutAdherence(habitLogs, plans) {
  if (!habitLogs || !plans.workout?.content?.daysPerWeek) {
    return 0;
  }

  const workoutsDone = habitLogs.filter((log) => log.workoutDone).length;
  const scheduled = plans.workout.content.daysPerWeek * 4; // 4 weeks
  const adherence = (workoutsDone / Math.max(1, scheduled)) * 100;

  return Math.min(100, adherence);
}

/**
 * Progress trend toward goal
 * @param {Array} progressEntries
 * @param {string} goal — weight_loss, weight_gain, muscle_gain, maintenance
 * @returns {number} 0-100
 */
function calculateProgressTrend(progressEntries, goal) {
  if (progressEntries.length < 2) {
    return 50; // neutral if not enough data
  }

  const sorted = progressEntries.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const oldest = sorted[0].weightKg;
  const newest = sorted[sorted.length - 1].weightKg;
  const change = newest - oldest;

  switch (goal) {
    case "weight_loss":
      return change < 0 ? 100 : change < 0.2 ? 50 : 0;
    case "weight_gain":
      return change > 0 ? 100 : change > -0.2 ? 50 : 0;
    case "muscle_gain":
      // Proxy: weight gain with workouts (checked elsewhere)
      return change > 0 ? 100 : change > -0.2 ? 50 : 0;
    case "maintenance":
      return Math.abs(change) <= 1 ? 100 : Math.abs(change) <= 2 ? 50 : 0;
    default:
      return 50;
  }
}

export { calculateWorkoutAdherence, calculateProgressTrend };
