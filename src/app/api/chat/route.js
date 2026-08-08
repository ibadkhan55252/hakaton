import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import ChatMessage from "@/models/chat-message.js";
import Flag from "@/models/flag.js";
import AiUsageLog from "@/models/ai-usage-log.js";
import { chatStream, shouldFlagMessage } from "@/lib/ai/chat.js";
import { checkDailyLimit } from "@/lib/rate-limit.js";
import { ok, withError, ApiError } from "@/lib/http.js";
import { z } from "zod";

const chatSchema = z.object({
  content: z.string().min(1).max(5000),
});

const DAILY_LIMIT = 100;

/**
 * POST /api/chat
 * Streaming chat endpoint
 */
export const POST = withError(async (request) => {
  const user = await requireUser();
  const body = await request.json();
  const { content } = chatSchema.parse(body);

  await connectDB();

  // Check rate limit
  const limit = checkDailyLimit(user._id.toString(), "chat", DAILY_LIMIT);
  if (!limit.allowed) {
    throw new ApiError(429, `Chat limit reached (${DAILY_LIMIT}/day). Try again tomorrow.`);
  }

  // Save user message
  await ChatMessage.create({
    userId: user._id,
    role: "user",
    content,
  });

  // Check if message should be flagged
  if (shouldFlagMessage(content)) {
    await Flag.create({
      targetType: "chat_message",
      targetId: null, // Will be filled by admin
      raisedBy: "system",
      reason: "Potential safety concern detected",
      status: "open",
    });
  }

  // Get streaming response
  const startTime = Date.now();
  try {
    const stream = await chatStream(content, user);

    // Collect response for logging
    let fullResponse = "";
    const textStream = stream.toAIStream({
      onText: (text) => {
        fullResponse += text;
      },
    });

    // Log usage after stream completes
    setTimeout(async () => {
      try {
        await ChatMessage.create({
          userId: user._id,
          role: "assistant",
          content: fullResponse,
          tokenUsage: stream.usage ? {
            prompt: stream.usage.promptTokens,
            completion: stream.usage.completionTokens,
          } : undefined,
        });

        await AiUsageLog.create({
          userId: user._id,
          feature: "chat",
          provider: "openai", // or from env
          model: "gpt-4o-mini",
          promptTokens: stream.usage?.promptTokens || 0,
          completionTokens: stream.usage?.completionTokens || 0,
          latencyMs: Date.now() - startTime,
          success: true,
        });
      } catch (error) {
        console.error("Error logging chat:", error);
      }
    }, 0);

    return textStream;
  } catch (error) {
    await AiUsageLog.create({
      userId: user._id,
      feature: "chat",
      provider: "openai",
      model: "gpt-4o-mini",
      latencyMs: Date.now() - startTime,
      success: false,
      error: error.message,
    });

    throw new ApiError(502, "Chat generation failed. Please try again.");
  }
});

/**
 * GET /api/chat/history?cursor=ID
 * Paginated chat history
 */
export const GET = withError(async (request) => {
  const user = await requireUser();
  const { searchParams } = new URL(request.url);
  const cursor = searchParams.get("cursor");

  await connectDB();

  const pageSize = 50;
  let query = { userId: user._id };

  if (cursor) {
    query.createdAt = { $lt: cursor };
  }

  const messages = await ChatMessage.find(query)
    .sort({ createdAt: -1 })
    .limit(pageSize + 1)
    .lean();

  const hasMore = messages.length > pageSize;
  const pageMessages = messages.slice(0, pageSize);
  const nextCursor = hasMore ? pageMessages[pageMessages.length - 1].createdAt : null;

  return ok({
    data: pageMessages,
    nextCursor,
    hasMore,
  });
});
