/**
 * In-memory per-user feature rate limits (resets on process restart).
 * Key: `${userId}:${feature}:${windowId}`
 */

/** @type {Map<string, { count: number, resetAt: number }>} */
const buckets = new Map();

/**
 * @param {string} userId
 * @param {string} feature e.g. "plan:diet", "plan:workout", "chat", "insights"
 * @param {number} limit max hits in the window
 * @param {number} windowMs window length in ms
 * @returns {{ allowed: boolean, remaining: number, resetAt: number }}
 */
export function checkRateLimit(userId, feature, limit, windowMs) {
  const windowId = Math.floor(Date.now() / windowMs);
  const key = `${userId}:${feature}:${windowId}`;
  const now = Date.now();
  const resetAt = (windowId + 1) * windowMs;

  const entry = buckets.get(key) ?? { count: 0, resetAt };
  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, resetAt };
  }

  entry.count += 1;
  buckets.set(key, entry);
  return { allowed: true, remaining: limit - entry.count, resetAt };
}

/** Daily limit helper (UTC day buckets). */
export function checkDailyLimit(userId, feature, limit) {
  const dayMs = 24 * 60 * 60 * 1000;
  return checkRateLimit(userId, feature, limit, dayMs);
}

/** Weekly limit helper (7-day buckets from epoch). */
export function checkWeeklyLimit(userId, feature, limit) {
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  return checkRateLimit(userId, feature, limit, weekMs);
}
