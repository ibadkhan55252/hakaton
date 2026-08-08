/**
 * Server-side auth: session cookie management, requireUser / requireAdmin.
 *
 * Defense in depth: the JWT alone is never enough — require* helpers also
 * load the user from the DB and reject banned accounts.
 */
import { cookies } from "next/headers";
import { connectDB } from "./db.js";
import User from "../models/user.js";
import { ApiError } from "./http.js";
import { COOKIE_NAME, signToken, verifyToken, cookieOptions } from "./token.js";

/**
 * Create and set the httpOnly session cookie for a user.
 * @param {{ id: string, role: string, name: string }} user
 */
export async function createSession(user) {
  const token = await signToken({ sub: user.id, role: user.role, name: user.name });
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, cookieOptions());
}

/** Clear the session cookie (logout / banned). */
export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/**
 * Read + verify the token from cookies. No DB access — optimistic check.
 * @returns {Promise<{ userId: string, role: string, name: string } | null>}
 */
export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const payload = await verifyToken(token);
  if (!payload) return null;
  return { userId: payload.sub, role: payload.role, name: payload.name };
}

/** Safe user shape for API responses / client components. */
export function toSafeUser(doc) {
  const u = doc.toObject ? doc.toObject() : doc;
  return {
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    goal: u.goal,
    onboardingComplete: u.onboardingComplete ?? false,
    currentStreak: u.currentStreak ?? 0,
    bestStreak: u.bestStreak ?? 0,
    fitnessScore: u.fitnessScore ?? 0,
    profile: u.profile ?? null,
  };
}

/**
 * API auth gate. Throws 401 when unauthenticated, 403 when banned.
 * @returns {Promise<import("mongoose").Document>} the DB user
 */
export async function requireUser() {
  const session = await getSession();
  if (!session) throw new ApiError(401, "Not authenticated");

  await connectDB();
  const user = await User.findById(session.userId);
  if (!user) throw new ApiError(401, "Not authenticated");
  if (user.status === "banned") throw new ApiError(403, "Account suspended");

  return user;
}

/**
 * Admin gate. Throws 403 for non-admins, 401 unauthenticated, 403 banned.
 * Re-checks role + status from the DB — never trusts the token alone.
 * @returns {Promise<import("mongoose").Document>} the DB user
 */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) throw new ApiError(401, "Not authenticated");

  await connectDB();
  const user = await User.findById(session.userId);
  if (!user) throw new ApiError(401, "Not authenticated");
  if (user.status === "banned") throw new ApiError(403, "Account suspended");
  if (user.role !== "admin") throw new ApiError(403, "Forbidden");

  return user;
}
