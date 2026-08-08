import { requireUser, toSafeUser } from "@/lib/auth";
import { ok, withError } from "@/lib/http";
import { onboardingSchema } from "@/lib/validation/profile";

/** GET /api/profile — current user (used to prefill the wizard). */
export const GET = withError(async () => {
  const user = await requireUser();
  return ok({ user: toSafeUser(user) });
});

/** PATCH /api/profile — complete onboarding or update profile data. */
export const PATCH = withError(async (req) => {
  const user = await requireUser();
  const body = await req.json();
  const parsed = onboardingSchema.parse(body);

  user.profile = parsed.profile;
  user.goal = parsed.goal;
  user.onboardingComplete = true;
  await user.save();

  return ok({ user: toSafeUser(user) });
});
