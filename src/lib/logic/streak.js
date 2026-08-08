/**
 * Streak calculation logic
 * A day counts toward streak if completedAll is true (all habits for that day done)
 */

/**
 * Calculate current and best streaks from habit logs
 * @param {Array} habitLogs — sorted by date ascending, { date, completedAll }
 * @param {string} today — YYYY-MM-DD
 * @returns {{ currentStreak: number, bestStreak: number }}
 */
export function calculateStreaks(habitLogs, today) {
  if (!habitLogs || habitLogs.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  const logs = habitLogs.sort((a, b) => a.date.localeCompare(b.date));
  const logMap = new Map(logs.map((log) => [log.date, log.completedAll]));

  let currentStreak = 0;
  let bestStreak = 0;

  // Calculate current streak: consecutive days ending today or yesterday
  let checkDate = today;
  for (let i = 0; i < 365; i++) {
    if (logMap.has(checkDate) && logMap.get(checkDate)) {
      currentStreak++;
    } else if (i === 0) {
      // If today didn't count, try yesterday
      checkDate = addDays(today, -1);
      if (logMap.has(checkDate) && logMap.get(checkDate)) {
        currentStreak = 1;
      } else {
        break;
      }
    } else {
      break;
    }
    checkDate = addDays(checkDate, -1);
  }

  // Find longest streak in history
  let tempStreak = 0;
  for (const log of logs) {
    if (log.completedAll) {
      tempStreak++;
      bestStreak = Math.max(bestStreak, tempStreak);
    } else {
      tempStreak = 0;
    }
  }

  return { currentStreak, bestStreak };
}

/**
 * Helper: add days to a date string
 * @param {string} dateStr — YYYY-MM-DD
 * @param {number} days
 * @returns {string} — YYYY-MM-DD
 */
function addDays(dateStr, days) {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
}

export { addDays };
