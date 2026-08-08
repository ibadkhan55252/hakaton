import { requireUser } from '@/lib/auth';

/**
 * DEBUG endpoint to see current user state
 * Remove this in production
 */
export async function GET() {
  try {
    const user = await requireUser();
    return Response.json({
      data: {
        id: user._id?.toString(),
        name: user.name,
        email: user.email,
        onboardingComplete: user.onboardingComplete,
        goal: user.goal,
        profile: user.profile,
        currentStreak: user.currentStreak,
        fitnessScore: user.fitnessScore,
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 401 });
  }
}
