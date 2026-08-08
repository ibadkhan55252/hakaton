import { getSession, toSafeUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/user";
import { AppShell } from "@/components/app-shell";
import { OnboardingGate } from "@/components/onboarding-gate";

export default async function AppLayout({ children }) {
  const session = await getSession();
  if (!session) return children;

  await connectDB();
  const user = await User.findById(session.userId);
  if (!user) return children;

  const safe = toSafeUser(user);
  const bare = !safe.onboardingComplete;

  return (
    <OnboardingGate onboardingComplete={safe.onboardingComplete}>
      <AppShell user={safe} bare={bare}>
        {children}
      </AppShell>
    </OnboardingGate>
  );
}
