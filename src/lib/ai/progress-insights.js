import { generateObject } from "ai";
import { z } from "zod";
import { getModel } from "./provider.js";
import HabitLog from "@/models/habit-log.js";
import Plan from "@/models/plan.js";

const insightsSchema = z.object({
  summary: z.string().describe("2-3 sentence summary of visible progress and changes"),
  changes: z
    .array(z.string())
    .describe("2-3 specific positive changes observed (e.g., muscle definition, posture, etc.)"),
  suggestions: z
    .array(z.string())
    .describe("2-3 actionable suggestions for continued progress (e.g., increase volume, focus on X, etc.)"),
});

/**
 * Generate AI insights from progress photos
 * @param {Object} options
 * @param {Object} options.user
 * @param {string[]} options.photoAssetIds - array of photo data URLs
 * @param {number} options.weightKg
 * @returns {Promise<{summary, changes, suggestions}>}
 */
export async function generateProgressInsights({ user, photoAssetIds, weightKg }) {
  // Get user context
  const habits = await HabitLog.find({ userId: user._id })
    .sort({ date: -1 })
    .limit(14)
    .lean();

  const plans = await Plan.find({ userId: user._id, status: "active" }).lean();

  const habitSummary =
    habits.length > 0
      ? `Recent habits: ${habits.filter((h) => h.completedAll).length}/14 days completed, ${habits.filter((h) => h.workoutDone).length} workouts`
      : "No recent habit data";

  const planSummary =
    plans.length > 0
      ? `Active plans: ${plans.map((p) => `${p.type} (${p.content?.daysPerWeek ?? "?"}/week)`).join(", ")}`
      : "No active plans";

  // Build message with images — media type derived from each data URL
  const imageMessages = photoAssetIds.map((assetId) => {
    const [header, data] = assetId.split(",");
    const mediaType = header?.match(/data:(.*?);base64/)?.[1] ?? "image/jpeg";
    return {
      type: "image",
      source: {
        type: "base64",
        media_type: mediaType,
        data,
      },
    };
  });

  const textContent = {
    type: "text",
    text: `You are an AI fitness coach analyzing progress photos.

User Profile:
- Goal: ${user.goal?.replace(/_/g, " ") || "Not set"}
- Current Weight: ${weightKg} kg
- ${habitSummary}
- ${planSummary}

Analyze these photos for:
1. Visible muscle definition or tone
2. Posture improvements
3. Overall body composition changes
4. Confidence/presentation

Provide encouraging, specific feedback.`,
  };

  try {
    const result = await generateObject({
      model: getModel(),
      schema: insightsSchema,
      messages: [
        {
          role: "user",
          content: [textContent, ...imageMessages],
        },
      ],
    });

    return result.object;
  } catch (error) {
    console.error("Error generating progress insights:", error);
    throw error;
  }
}
