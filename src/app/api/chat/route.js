import { createTextStreamResponse, toTextStream } from "ai";
import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import ChatMessage from "@/models/chat-message.js";
import Flag from "@/models/flag.js";
import AiUsageLog from "@/models/ai-usage-log.js";
import { chatStream, shouldFlagMessage } from "@/lib/ai/chat.js";
import { getModelId, getProviderName } from "@/lib/ai/provider.js";
import { checkDailyLimit } from "@/lib/rate-limit.js";
import { ok, withError, ApiError } from "@/lib/http.js";
import { z } from "zod";

const chatSchema = z.object({
  content: z.string().min(1).max(5000),
});

const DAILY_LIMIT = 100;

/**
 * POST /api/chat — streaming chat endpoint.
 * Streams text deltas; persists user + assistant messages and usage logs.
 */
export const POST = withError(async (request) => {
  const user = await requireUser();
  const body = await request.json();
  const { content } = chatSchema.parse(body);

  await connectDB();

  // Rate limit
  const limit = checkDailyLimit(user._id.toString(), "chat", DAILY_LIMIT);
  if (!limit.allowed) {
    throw new ApiError(429, `Chat limit reached (${DAILY_LIMIT}/day). Try again tomorrow.`);
  }

  // Save user message
  await ChatMessage.create({ userId: user._id, role: "user", content });

  // Safety flag
  if (shouldFlagMessage(content)) {
    await Flag.create({
      targetType: "chat_message",
      targetId: null,
      raisedBy: "system",
      reason: "Potential safety concern detected",
      status: "open",
    });
  }

  const startTime = Date.now();

  const { result, isMock, mockText } = await chatStream(content, user, {
    onFinish: async ({ text, usage }) => {
      try {
        await ChatMessage.create({
          userId: user._id,
          role: "assistant",
          content: text,
          tokenUsage: usage,
        });
        await AiUsageLog.create({
          userId: user._id,
          feature: "chat",
          provider: getProviderName(),
          model: getModelId(),
          promptTokens: usage.promptTokens ?? 0,
          completionTokens: usage.completionTokens ?? 0,
          latencyMs: Date.now() - startTime,
          success: true,
        });
      } catch (error) {
        console.error("Error persisting chat:", error);
      }
    },
  });

  // Mock fallback: stream the canned text word-by-word so the client
  // still sees a streaming response.
  if (isMock) {
    const encoder = new TextEncoder();
    const words = mockText.split(" ");
    const stream = new ReadableStream({
      start(controller) {
        let i = 0;
        const send = () => {
          if (i < words.length) {
            controller.enqueue(encoder.encode(words[i] + (i < words.length - 1 ? " " : "")));
            i += 1;
            setTimeout(send, 40);
          } else {
            controller.close();
          }
        };
        send();
      },
    });
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return createTextStreamResponse({
    stream: toTextStream({ stream: result.stream }),
  });
});

/**
 * GET /api/chat/history?cursor=ID — paginated chat history.
 */
export const GET = withError(async (request) => {
  const user = await requireUser();
  const { searchParams } = new URL(request.url);
  const cursor = searchParams.get("cursor");

  await connectDB();

  const pageSize = 50;
  const query = cursor ? { userId: user._id, createdAt: { $lt: cursor } } : { userId: user._id };

  const messages = await ChatMessage.find(query)
    .sort({ createdAt: -1 })
    .limit(pageSize + 1)
    .lean();

  const hasMore = messages.length > pageSize;
  const pageMessages = messages.slice(0, pageSize);
  const nextCursor = hasMore ? pageMessages[pageMessages.length - 1].createdAt : null;

  return ok({ messages: pageMessages, nextCursor, hasMore });
});