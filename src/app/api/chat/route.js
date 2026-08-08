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
export const POST = async (request) => {
  try {
    const user = await requireUser();
    const body = await request.json();
    const { content } = chatSchema.parse(body);

    await connectDB();

    // Check rate limit
    const limit = checkDailyLimit(user._id.toString(), "chat", DAILY_LIMIT);
    if (!limit.allowed) {
      return Response.json(
        { error: `Chat limit reached (${DAILY_LIMIT}/day). Try again tomorrow.` },
        { status: 429 }
      );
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
        targetId: null,
        raisedBy: "system",
        reason: "Potential safety concern detected",
        status: "open",
      });
    }

    // Get streaming response
    const startTime = Date.now();
    const result = await chatStream(content, user);

    // Log usage asynchronously
    (async () => {
      try {
        await AiUsageLog.create({
          userId: user._id,
          feature: "chat",
          provider: "google",
          model: "gemini-2.0-flash",
          promptTokens: result.usage?.promptTokens || 0,
          completionTokens: result.usage?.completionTokens || 0,
          latencyMs: Date.now() - startTime,
          success: true,
        });

        // For mock responses, save the text directly
        if (result.isMock && typeof result.text === 'string') {
          await ChatMessage.create({
            userId: user._id,
            role: "assistant",
            content: result.text,
            tokenUsage: result.usage,
          });
        }
      } catch (error) {
        console.error("Error logging chat:", error);
      }
    })();

    // For real API responses with toAIStreamResponse method
    if (result.toAIStreamResponse && typeof result.toAIStreamResponse === 'function') {
      return result.toAIStreamResponse();
    }

    // For mock responses or when toAIStreamResponse is not available
    if (result.isMock && result.text && typeof result.text === 'string') {
      const encoder = new TextEncoder();
      const text = result.text;
      const words = text.split(' ');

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

    // Fallback error response
    console.error('Unexpected response format:', result);
    return Response.json(
      { error: 'Invalid response format from AI' },
      { status: 500 }
    );
  } catch (error) {
    console.error("Chat API error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Chat generation failed" },
      { status: 500 }
    );
  }
};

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
