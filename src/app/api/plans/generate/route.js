import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/user";
import { generatePlanForUser, toSafePlan } from "@/lib/ai/generate-plan";
import { ok, withError, ApiError } from "@/lib/http";
import { checkDailyLimit } from "@/lib/rate-limit";
import { generatePlanSchema } from "@/lib/validation/plan";

const DAILY_LIMIT = 5;

/** POST /api/plans/generate — body `{ type: "diet"|"workout" }` */
export const POST = withError(async (req) => {
  const user = await requireUser();
  const body = await req.json();
  const { type } = generatePlanSchema.parse(body);

  // Refresh user from DB to ensure latest data
  await connectDB();
  const freshUser = await User.findById(user._id);
  if (!freshUser) {
    throw new ApiError(404, "User not found");
  }

  const limit = checkDailyLimit(freshUser._id.toString(), `plan:${type}`, DAILY_LIMIT);
  if (!limit.allowed) {
    throw new ApiError(429, `Plan generation limit reached (${DAILY_LIMIT}/day for ${type}). Try again tomorrow.`);
  }

  const plan = await generatePlanForUser(freshUser, type);
  return ok({ plan: toSafePlan(plan) }, 201);
});
