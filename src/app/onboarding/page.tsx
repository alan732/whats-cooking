"use client";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";
import { Skeleton } from "@/components/ui/Skeleton";
import { ToastViewport } from "@/components/ui/ToastViewport";
import { useHydrated } from "@/hooks/useHydrated";

export default function OnboardingPage() {
  const ready = useHydrated(); // wait for localStorage so the draft starts from saved data
  return (
    <>
      {ready ? <OnboardingFlow /> : <div className="mx-auto max-w-xl space-y-4 p-6"><Skeleton className="h-8 w-2/3" /><Skeleton className="h-40" /></div>}
      <ToastViewport />
    </>
  );
}
