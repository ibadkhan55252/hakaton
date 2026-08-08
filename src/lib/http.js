/**
 * Shared HTTP helpers + error plumbing for route handlers.
 * Convention: success → `ok(data)` (200/201), failure → `fail(status, msg)`
 * which always returns `{ error: string }`.
 */
import { ZodError } from "zod";
import { logError } from "./log.js";

/** Error thrown by domain code; caught by `withError` and logged. */
export class ApiError extends Error {
  /**
   * @param {number} status HTTP status
   * @param {string} message client-safe message
   */
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** @param {unknown} data */
export function ok(data, status = 200) {
  return Response.json({ data }, { status });
}

/** @param {number} status @param {string} message */
export function fail(status, message) {
  return Response.json({ error: message }, { status });
}

/**
 * Wrap a route handler with shared error handling: ApiError → its status,
 * ZodError → 400 with first message, everything else → 500 + SystemLog.
 * @param {(request: Request, ctx?: any) => Promise<Response>} handler
 */
export function withError(handler) {
  return async (request, ctx) => {
    try {
      return await handler(request, ctx);
    } catch (err) {
      if (err instanceof ApiError) {
        return fail(err.status, err.message);
      }
      if (err instanceof ZodError) {
        return fail(400, err.issues[0]?.message ?? "Invalid input");
      }
      logError("api", "Unhandled route error", { error: err.message, stack: err.stack });
      return fail(500, "Something went wrong. Please try again.");
    }
  };
}
