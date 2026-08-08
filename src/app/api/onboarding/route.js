import { requireUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/user";
import { onboardingSchema } from "@/lib/validation/profile";
import { ok, withError, ApiError } from "@/lib/http";

/**
 * POST /api/onboarding — save profile + mark onboarding complete
 */
export const POST = withError(async (req) => {
  const user = await requireUser();
  const body = onboardingSchema.parse(await req.json());

  await connectDB();

  const updated = await User.findByIdAndUpdate(
    user._id,
    {
      profile: body.profile,
      goal: body.goal,
      onboardingComplete: true,
    },
    { new: true }
  );

  if (!updated) {
    throw new ApiError(404, "User not found");
  }

  return ok(
    {
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        onboardingComplete: updated.onboardingComplete,
      },
    },
    200
  );
});

/**
 * GET /api/onboarding — check if user has completed onboarding
 */
export const GET = withError(async (req) => {
  const user = await requireUser();

  await connectDB();
  const doc = await User.findById(user._id).lean();

  if (!doc) {
    throw new ApiError(404, "User not found");
  }

  return ok({
    onboardingComplete: doc.onboardingComplete,
    profile: doc.profile,
    goal: doc.goal,
  });
});
