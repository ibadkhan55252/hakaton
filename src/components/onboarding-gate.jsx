"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Client-side onboarding redirect — incomplete users stay on /onboarding;
 * completed users skip back to dashboard.
 * @param {{ onboardingComplete: boolean, children: import("react").ReactNode }} props
 */
export function OnboardingGate({ onboardingComplete, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const onOnboarding = pathname === "/onboarding";

  useEffect(() => {
    if (!onboardingComplete && !onOnboarding) {
      router.replace("/onboarding");
    } else if (onboardingComplete && onOnboarding) {
      router.replace("/dashboard");
    }
  }, [onboardingComplete, onOnboarding, router]);

  if (!onboardingComplete && !onOnboarding) return null;
  if (onboardingComplete && onOnboarding) return null;

  return children;
}
