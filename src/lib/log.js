/**
 * SystemLog writer (Mongoose model defined in models/system-log.js).
 * Called from lib/http.js on caught server errors. Never throws.
 */
import { connectDB } from "./db.js";
import SystemLog from "../models/system-log.js";

/**
 * @param {string} level 'info' | 'warn' | 'error'
 * @param {string} scope e.g. 'api', 'auth', 'ai'
 * @param {string} message
 * @param {object} [meta]
 */
export async function log(level, scope, message, meta = {}) {
  try {
    await connectDB();
    await SystemLog.create({ level, scope, message, meta });
  } catch {
    // logging must never break the request
  }
}

/** @param {string} scope @param {string} message @param {object} [meta] */
export function logError(scope, message, meta = {}) {
  return log("error", scope, message, meta);
}

/** @param {string} scope @param {string} message @param {object} [meta] */
export function logWarn(scope, message, meta = {}) {
  return log("warn", scope, message, meta);
}
