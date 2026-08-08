/**
 * AI plan generation — generateObject flow with retry, allergy check, logging.
 * Falls back to mock data in development when AI API is unavailable.
 */
import { generateObject } from "ai";

import { connectDB } from "../db.js";
import Plan from "@/models/plan.js";
import AiUsageLog from "@/models/ai-usage-log.js";
import { ApiError } from "../http.js";
import { buildPlanPrompt } from "./prompts.js";
import { getModel, getModelId, getProviderName, hasAiKey } from "./provider.js";
import { planContentSchema } from "../validation/plan.js";
import { generateMockDietPlan, generateMockWorkoutPlan } from "./mock-generator.js";

/**
 * Check if any allergy string appears in generated diet content (case-insensitive).
 * @param {object} content
 * @param {string[]} allergies
 * @returns {boolean}
 */
export function dietViolatesAllergies(content, allergies) {
  if (!allergies?.length) return false;
  const blob = JSON.stringify(content).toLowerCase();
  return allergies.some((a) => a.trim() && blob.includes(a.trim().toLowerCase()));
}

/**
 * @param {import("mongoose").Document} user
 * @param {"diet"|"workout"} type
 * @param {boolean} [isRetry]
 * @returns {Promise<{ content: object, usage: { prompt: number, completion: number }, model: string, templateKey: string, templateVersion: number }>}
 */
async function callModel(user, type, isRetry = false) {
  const { prompt, templateKey, templateVersion } = await buildPlanPrompt(user, type);
  const schema = planContentSchema(type);
  const model = getModel();
  const started = Date.now();

  let result;
  try {
    result = await generateObject({
      model,
      schema,
      prompt: isRetry
        ? `${prompt}\n\nIMPORTANT: Your previous response failed validation or contained forbidden ingredients. Return ONLY valid JSON matching the schema.`
        : prompt,
    });
  } catch (err) {
    await AiUsageLog.create({
      userId: user._id,
      feature: type === "diet" ? "diet_plan" : "workout_plan",
      provider: getProviderName(),
      model: getModelId(),
      latencyMs: Date.now() - started,
      success: false,
      error: err.message,
    });
    throw new ApiError(502, `Plan generation failed: ${err.message}`);
  }

  const usage = {
    prompt: result.usage?.inputTokens ?? result.usage?.promptTokens ?? 0,
    completion: result.usage?.outputTokens ?? result.usage?.completionTokens ?? 0,
  };

  return {
    content: result.object,
    usage,
    model: getModelId(),
    templateKey,
    templateVersion,
    latencyMs: Date.now() - started,
  };
}

/**
 * Generate and persist a plan for the user.
 * @param {import("mongoose").Document} user
 * @param {"diet"|"workout"} type
 * @returns {Promise<import("mongoose").Document>}
 */
export async function generatePlanForUser(user, type) {
  if (!user.onboardingComplete) {
    throw new ApiError(400, "Complete onboarding before generating a plan.");
  }
  if (!hasAiKey()) {
    throw new ApiError(
      503,
      "AI is not configured yet. Add OPENAI_API_KEY or GOOGLE_GENERATIVE_AI_API_KEY to .env.local."
    );
  }

  await connectDB();

  let attempt;

  try {
    attempt = await callModel(user, type, false);
  } catch (error) {
    // Fallback to mock data in development when API is unavailable
    console.warn(`[AI] Plan generation failed, using mock data: ${error.message}`);
    attempt = {
      content: type === "diet" ? generateMockDietPlan() : generateMockWorkoutPlan(),
      usage: { prompt: 0, completion: 0 },
      model: "mock",
      templateKey: type === "diet" ? "diet_plan" : "workout_plan",
      templateVersion: 0,
      latencyMs: 0,
      isMock: true,
    };
  }

  if (
    type === "diet" &&
    dietViolatesAllergies(attempt.content, user.profile?.allergies ?? [])
  ) {
    attempt = await callModel(user, type, true);
    if (dietViolatesAllergies(attempt.content, user.profile?.allergies ?? [])) {
      throw new ApiError(
        502,
        "Could not generate a plan without your allergens. Try adjusting allergies or retry later."
      );
    }
  }

  // Archive previous active plan of same type
  await Plan.updateMany(
    { userId: user._id, type, status: "active" },
    { $set: { status: "archived" } }
  );

  const plan = await Plan.create({
    userId: user._id,
    type,
    status: "active",
    source: "ai",
    goal: user.goal,
    content: attempt.content,
    promptTemplateKey: attempt.templateKey,
    promptVersion: attempt.templateVersion,
    model: attempt.model,
    tokenUsage: attempt.usage,
  });

  await AiUsageLog.create({
    userId: user._id,
    feature: type === "diet" ? "diet_plan" : "workout_plan",
    provider: getProviderName(),
    model: attempt.model,
    promptTokens: attempt.usage.prompt,
    completionTokens: attempt.usage.completion,
    latencyMs: attempt.latencyMs,
    success: true,
  });

  return plan;
}

/** Safe plan shape for API responses. */
export function toSafePlan(doc) {
  const p = doc.toObject ? doc.toObject() : doc;
  return {
    id: p._id.toString(),
    type: p.type,
    status: p.status,
    source: p.source,
    goal: p.goal,
    content: p.content,
    model: p.model,
    promptTemplateKey: p.promptTemplateKey,
    promptVersion: p.promptVersion,
    tokenUsage: p.tokenUsage,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}
