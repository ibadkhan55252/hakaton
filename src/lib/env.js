/**
 * Central environment validation. Every server entry point imports `env`
 * so misconfiguration fails fast at boot with a clear message.
 *
 * Secrets are only ever read server-side. The client sees only
 * NEXT_PUBLIC_* values, which are inlined by the bundler.
 *
 * @returns {Readonly<Record<string, string>>} validated environment
 * @throws {Error} with a human-readable message when required vars are missing
 */
import { z } from "zod";

const schema = z.object({
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required (e.g. mongodb://localhost:27017/ai-fitness-coach)"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  AI_PROVIDER: z.enum(["openai", "google"]).default("openai"),
  AI_MODEL: z.string().default(""), // empty => provider default applied in lib/ai/provider.js
  OPENAI_API_KEY: z.string().optional(),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().optional(),
  UPLOAD_DIR: z.string().default("./storage/uploads"),
  ADMIN_EMAIL: z.string().email().default("admin@fitness.local"),
  ADMIN_PASSWORD: z.string().min(8).default("change-me"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
});

const result = schema.safeParse(process.env);

if (!result.success) {
  const issues = result.error.issues
    .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
    .join("\n");
  throw new Error(
    `Invalid environment configuration. Check your .env.local file:\n${issues}`
  );
}

/** AI provider key check: warn (not crash) so the app runs without keys. */
const { AI_PROVIDER, OPENAI_API_KEY, GOOGLE_GENERATIVE_AI_API_KEY } = result.data;
if (AI_PROVIDER === "openai" && !OPENAI_API_KEY) {
  console.warn("[env] AI_PROVIDER=openai but OPENAI_API_KEY is missing — AI features will fail with a friendly error until set.");
}
if (AI_PROVIDER === "google" && !GOOGLE_GENERATIVE_AI_API_KEY) {
  console.warn("[env] AI_PROVIDER=google but GOOGLE_GENERATIVE_AI_API_KEY is missing — AI features will fail with a friendly error until set.");
}

export const env = Object.freeze(result.data);
