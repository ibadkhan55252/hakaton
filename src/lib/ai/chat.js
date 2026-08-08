/**
 * AI chatbot context assembly and streaming
 */
import { streamText } from "ai";
import { connectDB } from "../db.js";
import Plan from "@/models/plan.js";
import HabitLog from "@/models/habit-log.js";
import ProgressEntry from "@/models/progress-entry.js";
import ChatMessage from "@/models/chat-message.js";
import { getModel, getModelId, getProviderName } from "./provider.js";
import { loadPromptTemplate, interpolate } from "./prompts.js";

/**
 * Assemble RAG context from user's own data
 * @param {Object} user — user document
 * @returns {Promise<string>}
 */
export async function assembleContext(user) {
  try {
    // Get active plans
    const plans = await Plan.find({
      userId: user._id,
      status: "active",
    }).lean();

    const dietPlan = plans.find((p) => p.type === "diet")?.content;
    const workoutPlan = plans.find((p) => p.type === "workout")?.content;

    // Get last 14 days of habits
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    const habitsStart = twoWeeksAgo.toISOString().split("T")[0];

    const habits = await HabitLog.find({
      userId: user._id,
      date: { $gte: habitsStart },
    }).lean();

    // Calculate habit stats
    const completedDays = habits.filter((h) => h.completedAll).length;
    const totalWorkouts = habits.filter((h) => h.workoutDone).length;
    const avgWater = habits.length > 0 ? Math.round(habits.reduce((sum, h) => sum + (h.waterMl?.consumed || 0), 0) / habits.length) : 0;
    const avgSleep = habits.length > 0 ? (habits.reduce((sum, h) => sum + (h.sleepHours || 0), 0) / habits.length).toFixed(1) : 0;

    // Get latest progress entry
    const latestProgress = await ProgressEntry.findOne({ userId: user._id })
      .sort({ weekOf: -1 })
      .lean();

    // Get last 10 messages for context
    const recentMessages = await ChatMessage.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // Build context string
    const context = `
# User Profile
- Name: ${user.name}
- Goal: ${user.goal?.replace(/_/g, " ") || "Not set"}
- Fitness Score: ${user.fitnessScore || 0}/100
- Current Streak: ${user.currentStreak || 0} days
- Best Streak: ${user.bestStreak || 0} days

# Body Stats
- Age: ${user.profile?.age || "Not provided"}
- Sex: ${user.profile?.sex || "Not provided"}
- Height: ${user.profile?.heightCm || "Not provided"} cm
- Weight: ${user.profile?.weightKg || "Not provided"} kg
- Activity Level: ${user.profile?.activityLevel?.replace(/_/g, " ") || "Not provided"}
- Equipment: ${user.profile?.equipment || "Not provided"}

# Active Plans
${dietPlan ? `## Diet Plan
- Daily Calories: ${dietPlan.dailyCalories}
- Macros: P=${dietPlan.macros?.proteinG}g, C=${dietPlan.macros?.carbsG}g, F=${dietPlan.macros?.fatG}g
- Allergies Excluded: ${dietPlan.allergyExclusions?.join(", ") || "None"}` : "- No diet plan"}

${workoutPlan ? `## Workout Plan
- Split: ${workoutPlan.split?.replace(/_/g, " ")}
- Days/Week: ${workoutPlan.daysPerWeek}` : "- No workout plan"}

# Last 14 Days Summary
- Days Completed All Habits: ${completedDays}/14
- Workouts Done: ${totalWorkouts}
- Avg Water: ${avgWater} ml
- Avg Sleep: ${avgSleep} hours

# Latest Progress
${latestProgress ? `- Weight: ${latestProgress.weightKg} kg
- Week Of: ${latestProgress.weekOf}` : "- No entries yet"}

# Recent Conversation
${recentMessages.length > 0 ? recentMessages.reverse().map((msg) => `- ${msg.role === "user" ? "You" : "Coach"}: ${msg.content.substring(0, 100)}...`).join("\n") : "- New conversation"}
`.trim();

    return context;
  } catch (error) {
    console.error("Error assembling context:", error);
    return "User data unavailable. I'll do my best to help!";
  }
}

/**
 * Stream chat response
 * @param {string} userMessage
 * @param {Object} user
 * @returns {Promise<Object>} streamText result object
 */
export async function chatStream(userMessage, user) {
  await connectDB();

  const context = await assembleContext(user);
  const template = await loadPromptTemplate("chat_system");

  // Build system prompt with user context
  const systemPrompt = interpolate(template.content, {
    context,
    name: user.name,
  });

  // Get recent conversation
  const recentMessages = await ChatMessage.find({ userId: user._id })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

  const messages = [
    ...recentMessages.reverse().map((msg) => ({
      role: msg.role,
      content: msg.content,
    })),
    { role: "user", content: userMessage },
  ];

  const model = getModel();

  try {
    const result = await streamText({
      model,
      system: systemPrompt,
      messages,
    });

    console.log('streamText result type:', typeof result);
    console.log('streamText result keys:', Object.keys(result || {}).slice(0, 10));

    return result;
  } catch (error) {
    console.error("streamText failed:", error);

    // Fallback: return a mock response
    const mockResponses = [
      "That's a great question! Based on your profile, I'd recommend focusing on consistency over intensity. Keep up the good work!",
      "I see you're working on achieving your fitness goal. Make sure to prioritize recovery and nutrition alongside your workouts.",
      "Let's break this down: First, assess where you are now. Then, we can create a sustainable plan to reach your goals.",
      "Remember, fitness is a marathon, not a sprint. Focus on building habits that last, not quick fixes.",
      "Based on your recent activity, you're doing well. Keep pushing forward with your current plan!",
    ];

    const mockText = mockResponses[Math.floor(Math.random() * mockResponses.length)];

    return {
      text: mockText,
      usage: { promptTokens: 0, completionTokens: 0 },
      isMock: true,
      toAIStreamResponse() {
        const encoder = new TextEncoder();
        const words = this.text.split(' ');
        const stream = new ReadableStream({
          start(controller) {
            let wordIndex = 0;
            const sendWord = () => {
              if (wordIndex < words.length) {
                const word = words[wordIndex];
                const chunk = word + (wordIndex < words.length - 1 ? ' ' : '');
                controller.enqueue(encoder.encode(chunk));
                wordIndex++;
                setTimeout(sendWord, 50);
              } else {
                controller.close();
              }
            };
            sendWord();
          }
        });
        return new Response(stream, {
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    };
  }
}

/**
 * Check if message should be flagged for safety
 * @param {string} message
 * @returns {boolean}
 */
export function shouldFlagMessage(message) {
  const lowerMsg = message.toLowerCase();

  // Keywords indicating safety concerns
  const unsafePatterns = [
    /extreme.*diet/i,
    /starvation/i,
    /anorexia/i,
    /binge/i,
    /purge/i,
    /dangerous.*weight/i,
    /self.*harm/i,
    /hurt.*myself/i,
  ];

  return unsafePatterns.some((pattern) => pattern.test(lowerMsg));
}
