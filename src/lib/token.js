/**
 * Pure JWT helpers (jose). Kept free of DB/Next imports so it can be used
 * from proxy.js and lib/auth.js without pulling Mongoose into the proxy bundle.
 */
import { SignJWT, jwtVerify } from "jose";
import { env } from "./env.js";

export const COOKIE_NAME = "token";
export const TOKEN_MAX_AGE = 7 * 24 * 60 * 60; // 7 days, seconds

const encodedKey = new TextEncoder().encode(env.JWT_SECRET);

/**
 * Sign a JWT with the 7-day expiry used across the app.
 * @param {{ sub: string, role: string, name: string }} payload
 * @returns {Promise<string>}
 */
export async function signToken({ sub, role, name }) {
  return new SignJWT({ role, name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);
}

/**
 * Verify + decode a token. Returns null for anything invalid/expired.
 * @param {string | undefined} token
 * @returns {Promise<{ sub: string, role: string, name: string } | null>}
 */
export async function verifyToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, encodedKey, { algorithms: ["HS256"] });
    return {
      sub: payload.sub,
      role: payload.role ?? "user",
      name: payload.name ?? "",
    };
  } catch {
    return null;
  }
}

/** Cookie options shared by set/clear. */
export function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TOKEN_MAX_AGE,
  };
}
