"use client";
import { useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { RECIPES } from "@/data/recipes";
import { filterSafe } from "@/lib/safety";
import { useProfile } from "@/store/profile";
import { useToast } from "@/store/toast";

/** Recipes this user may be shown (equipment, diet, allergy and dislike filters applied) + a Surprise Me action. */
export function useSafeRecipes() {
  const profile = useProfile((s) => s.profile);
  const router = useRouter();
  const push = useToast((s) => s.push);
  const { safe, hidden } = useMemo(() => filterSafe(RECIPES, profile), [profile]);

  const surprise = useCallback(() => {
    if (safe.length === 0) return push("No recipes match your settings yet.", "error");
    router.push(`/recipe/${safe[Math.floor(Math.random() * safe.length)].id}`);
  }, [safe, router, push]);

  return { profile, safe, hidden, surprise };
}
