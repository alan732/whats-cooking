"use client";
import { useMemo } from "react";
import { Search, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { IngredientPicker } from "@/components/recipe/IngredientPicker";
import { RecipeRail } from "@/components/recipe/RecipeRail";
import { AdsterraBanner } from "@/components/ads/AdsterraBanner";
import { KitchenSummary } from "@/components/KitchenSummary";
import { costPerServing, totalMinutes } from "@/lib/matching";
import { kitchenMode } from "@/lib/kitchen";
import { useSafeRecipes } from "@/hooks/useSafeRecipes";
import { useKitchen } from "@/store/kitchen";
import { useLibrary } from "@/store/library";
import { RECIPE_MAP } from "@/data/recipes";
import type { Recipe } from "@/types";

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
const pick = (ids: string[], safe: Recipe[]) => ids.map((id) => RECIPE_MAP[id]).filter((r): r is Recipe => !!r && safe.includes(r));

export default function HomePage() {
  const { profile, safe, surprise } = useSafeRecipes();
  const selectedCount = useKitchen((s) => s.selected.length);
  const saved = useLibrary((s) => s.saved);
  const recent = useLibrary((s) => s.recent);
  const mode = kitchenMode(profile.equipment);

  const rails = useMemo(() => ({
    hostel: safe.filter((r) => r.tags.includes("hostel")).slice(0, 8),
    budget: [...safe].sort((a, b) => costPerServing(a) - costPerServing(b)).slice(0, 8),
    quick: safe.filter((r) => totalMinutes(r) <= 15).slice(0, 8),
    everyday: safe.filter((r) => r.mealTypes.some((m) => m === "lunch" || m === "dinner")).slice(0, 8),
  }), [safe]);

  return (
    <div className="space-y-8">
      <PageHeader title={`${greeting()}, ${profile.name}`} subtitle="Good food. Small budget. Any kitchen." />

      <Card className="space-y-4 p-5">
        <h2 className="font-display text-xl font-semibold">What&apos;s in your kitchen?</h2>
        <IngredientPicker variant="compact" />
        <div className="flex flex-wrap gap-2">
          <Button href="/discover"><Search className="h-4 w-4" aria-hidden />{selectedCount ? `What can I cook? (${selectedCount})` : "What can I cook?"}</Button>
          <Button variant="secondary" onClick={surprise}><Shuffle className="h-4 w-4" aria-hidden />Surprise me</Button>
          <Button href="/leftovers" variant="ghost">Leftover rescue</Button>
        </div>
      </Card>

      {mode === "hostel" && <RecipeRail title="Hostel-friendly meals" subtitle="No stove needed" recipes={rails.hostel} />}
      <RecipeRail title="Budget-friendly" subtitle="Cheapest per serving (estimates)" recipes={rails.budget} />
      <RecipeRail title="Quick recipes" subtitle="Ready in 15 minutes or less" recipes={rails.quick} />
      {mode === "regular" && <RecipeRail title="Everyday meals" subtitle="Lunch and dinner ideas" recipes={rails.everyday} />}
      <RecipeRail title="Recently viewed" recipes={pick(recent, safe)} />
      <RecipeRail title="Saved recipes" recipes={pick(saved, safe)} />

      <KitchenSummary />
      <AdsterraBanner />
    </div>
  );
}
