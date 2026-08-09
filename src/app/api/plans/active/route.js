import { requireUser } from "@/lib/auth";
import { toSafePlan } from "@/lib/ai/generate-plan";
import { connectDB } from "@/lib/db";
import { ok, withError, ApiError } from "@/lib/http";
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

/** DELETE /api/plans/active?type=diet|workout — archive the user's plan of that type */
export const DELETE = withError(async (request) => {
  const user = await requireUser();
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  if (!["diet", "workout"].includes(type)) {
    throw new ApiError(400, "type must be 'diet' or 'workout'");
  }

  await connectDB();

  const result = await Plan.updateOne(
    { userId: user._id, type, status: "active" },
    { $set: { status: "archived" } }
  );

  if (result.matchedCount === 0) {
    throw new ApiError(404, `No active ${type} plan to delete`);
  }

  return ok({ deleted: true, type });
});