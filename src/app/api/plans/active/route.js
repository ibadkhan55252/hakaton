import { requireUser } from "@/lib/auth";
import { toSafePlan } from "@/lib/ai/generate-plan";
import { connectDB } from "@/lib/db";
import { ok, withError } from "@/lib/http";
import Plan from "@/models/plan";

/** GET /api/plans/active — active diet + workout plans */
export const GET = withError(async () => {
  const user = await requireUser();
  await connectDB();

  const plans = await Plan.find({ userId: user._id, status: "active" })
    .sort({ type: 1 })
    .lean();

  const diet = plans.find((p) => p.type === "diet") ?? null;
  const workout = plans.find((p) => p.type === "workout") ?? null;

  return ok({
    diet: diet ? toSafePlan(diet) : null,
    workout: workout ? toSafePlan(workout) : null,
  });
});
