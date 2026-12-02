"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/Skeleton";
import { useHydrated } from "@/hooks/useHydrated";
import { getSupabase } from "@/lib/supabase/client";
import { useProfile } from "@/store/profile";

const GUEST_KEY = "wc-auth-guest";

/** Gates app routes behind /auth (when Supabase is configured and not guest) and /onboarding. */
export function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const ready = useHydrated();
  const onboarded = useProfile((s) => s.profile.onboarded);
  const router = useRouter();
  const sb = getSupabase();
  const [authState, setAuthState] = useState<"checking" | "authed" | "unauthed">(
    sb ? "checking" : "authed"
  );

  useEffect(() => {
    if (!ready) return;
    if (!sb) {
      setAuthState("authed");
      return;
    }
    let guest = false;
    try {
      guest = sessionStorage.getItem(GUEST_KEY) === "1";
    } catch {
      // ignore
    }
    if (guest) {
      setAuthState("authed");
      return;
    }
    sb.auth.getSession().then(({ data }) => {
      if (data.session) {
        setAuthState("authed");
      } else {
        setAuthState("unauthed");
        router.replace("/auth");
      }
    });
  }, [ready, sb, router]);

  useEffect(() => {
    if (ready && authState === "authed" && !onboarded) {
      router.replace("/onboarding");
    }
  }, [ready, authState, onboarded, router]);

  if (!ready || authState !== "authed" || !onboarded) {
    return (
      <div className="mx-auto max-w-md space-y-4 p-6">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-32" />
      </div>
    );
  }
  return <>{children}</>;
}
