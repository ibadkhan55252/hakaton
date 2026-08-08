/**
 * AI provider factory — returns a Vercel AI SDK model instance.
 */
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogle } from "@ai-sdk/google";
import { env } from "../env.js";

const DEFAULT_MODELS = {
  openai: "gpt-4o-mini",
  google: "gemini-2.0-flash",
};

/**
 * Whether the configured provider has an API key set.
 * @returns {boolean}
 */
export function hasAiKey() {
  if (env.AI_PROVIDER === "google") return Boolean(env.GOOGLE_GENERATIVE_AI_API_KEY);
  return Boolean(env.OPENAI_API_KEY);
}

/**
 * Resolved model id string for logging.
 * @returns {string}
 */
export function getModelId() {
  return env.AI_MODEL || DEFAULT_MODELS[env.AI_PROVIDER];
}

/**
 * @returns {import('ai').LanguageModel}
 */
export function getModel() {
  const modelId = getModelId();

  if (env.AI_PROVIDER === "google") {
    const google = createGoogle({ apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY });
    return google(modelId);
  }

  const openai = createOpenAI({ apiKey: env.OPENAI_API_KEY });
  return openai(modelId);
}

/** @returns {"openai"|"google"} */
export function getProviderName() {
  return env.AI_PROVIDER;
}
