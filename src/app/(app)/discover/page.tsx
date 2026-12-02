"use client";
import { useMemo, useState } from "react";
import { Search, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { AdsterraBanner } from "@/components/ads/AdsterraBanner";
import { IngredientPicker } from "@/components/recipe/IngredientPicker";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { BUDGET_NONE } from "@/lib/constants";
import { rankRecipes, timeLimit } from "@/lib/matching";
import { useSafeRecipes } from "@/hooks/useSafeRecipes";
import { useKitchen } from "@/store/kitchen";
import { usePantry } from "@/store/pantry";
import { isoDate } from "@/lib/plan";
import { AiPanel } from "@/components/ai/AiPanel";
import { INGREDIENT_MAP } from "@/data/ingredients";
import type { RecipeMatch } from "@/types";

const TIMES = [{ v: 10, l: "≤ 10 min" }, { v: 20, l: "≤ 20 min" }, { v: 40, l: "≤ 40 min" }, { v: Infinity, l: "Any time" }];

function Group({ title, note, items, showMatch }: { title: string; note?: string; items: RecipeMatch[]; showMatch: boolean }) {
  if (items.length === 0) return null;
  return (
    <section className="space-y-3">
      <div><h2 className="font-display text-xl font-semibold">{title}</h2>{note && <p className="text-sm text-muted">{note}</p>}</div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((m) => <RecipeCard key={m.recipe.id} recipe={m.recipe} match={m} showMatch={showMatch} />)}
      </div>
    </section>
  );
}

export default function DiscoverPage() {
  const { profile, safe, hidden, surprise } = useSafeRecipes();
  const selected = useKitchen((s) => s.selected);
  const pantry = usePantry((s) => s.items);
  const have = useMemo(() => {
    const m = new Map<string, number>(); const today = isoDate(new Date());
    pantry.filter((p) => !p.expiry || p.expiry >= today).forEach((p) => m.set(p.ingredientId, (m.get(p.ingredientId) ?? 0) + p.qty));
    selected.forEach((s) => m.set(s.id, Math.max(m.get(s.id) ?? 0, s.qty)));
    return m;
  }, [selected, pantry]);
  const hasSel = have.size > 0;

  const budgetOptions = useMemo(() => {
    const set = new Set([30, 50, 100]);
    if (profile.budgetPerMeal < BUDGET_NONE) set.add(profile.budgetPerMeal);
    return [...set].sort((a, b) => a - b);
  }, [profile.budgetPerMeal]);
  const [budget, setBudget] = useState<number>(profile.budgetPerMeal);
  const [minutes, setMinutes] = useState<number>(timeLimit(profile.timePref));
  const [extra, setExtra] = useState(0);

  const ranked = useMemo(() => rankRecipes(safe, have, profile, { maxCost: budget, maxMinutes: minutes }), [safe, have, profile, budget, minutes]);
  const ready = ranked.filter((m) => m.missing.length === 0);
  const almost = ranked.filter((m) => m.missing.length > 0 && m.missing.length <= 2);
  const more = ranked.filter((m) => m.missing.length > 2);
  const moreShown = more.slice(0, 6 + extra);

  return (
    <div className="space-y-6">
      <PageHeader title="Discover" subtitle="Tell us what you have. We'll show what you can cook." />
      <IngredientPicker />
      <AiPanel ingredientNames={selected.map((x) => INGREDIENT_MAP[x.id]?.name).filter(Boolean)} />

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Budget per serving">
          <span className="text-sm text-muted">Budget</span>
          {budgetOptions.map((b) => <Chip key={b} tone="saffron" selected={budget === b} onClick={() => setBudget(b)}>Under ₹{b}</Chip>)}
          <Chip tone="saffron" selected={budget >= BUDGET_NONE} onClick={() => setBudget(BUDGET_NONE)}>Any</Chip>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Time">
          <span className="text-sm text-muted">Time</span>
          {TIMES.map((t) => <Chip key={t.l} selected={minutes === t.v} onClick={() => setMinutes(t.v)}>{t.l}</Chip>)}
        </div>
        <p className="text-xs text-muted">Prices are rough estimates per serving in ₹, not live prices.</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {hidden > 0 ? `${hidden} recipe${hidden > 1 ? "s are" : " is"} hidden by your equipment, diet and allergy settings.` : "All recipes match your settings."}
        </p>
        <Button variant="secondary" size="sm" onClick={surprise}><Shuffle className="h-4 w-4" aria-hidden />Surprise me</Button>
      </div>

      {ranked.length === 0 ? (
        <EmptyState icon={Search} title="No recipes fit these filters"
          body="Try a higher budget or more time. Your equipment, diet and allergy settings are never relaxed."
          action={<Button variant="ghost" size="sm" onClick={() => { setBudget(BUDGET_NONE); setMinutes(Infinity); }}>Reset filters</Button>} />
      ) : hasSel ? (
        <div className="space-y-8">
          <Group title="Ready to cook" note="You have everything needed (salt, oil and basic spices assumed)." items={ready} showMatch />
          <Group title="Almost there" note="Just one or two things missing." items={almost} showMatch />
          <Group title="More ideas" items={moreShown} showMatch />
          {more.length > moreShown.length && (
            <div className="text-center"><Button variant="ghost" onClick={() => setExtra(extra + 6)}>Show more ideas</Button></div>
          )}
          {ready.length === 0 && almost.length === 0 && (
            <p className="text-sm text-muted">Nothing is close yet. Add a few more ingredients to see better matches.</p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <h2 className="font-display text-xl font-semibold">Recommended for you</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ranked.slice(0, 12 + extra).map((m) => <RecipeCard key={m.recipe.id} recipe={m.recipe} match={m} />)}
          </div>
          {ranked.length > 12 + extra && <div className="text-center"><Button variant="ghost" onClick={() => setExtra(extra + 6)}>Show more</Button></div>}
        </div>
      )}
      <AdsterraBanner />
    </div>
  );
}
