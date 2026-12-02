"use client";
import { useMemo } from "react";
import { Copy, Shuffle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { INGREDIENT_MAP, UNIT_LABEL, ingredientName } from "@/data/ingredients";
import { costPerServing } from "@/lib/matching";
import { SLOTS, isoDate, shoppingList, weekDates, weeklyCost } from "@/lib/plan";
import { BUDGET_NONE } from "@/lib/constants";
import { useSafeRecipes } from "@/hooks/useSafeRecipes";
import { usePantry } from "@/store/pantry";
import { usePlan } from "@/store/plan";
import { useToast } from "@/store/toast";
import { RECIPE_MAP } from "@/data/recipes";
import type { MealType } from "@/types";

const LABEL: Record<MealType, string> = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack" };

export default function PlanPage() {
  const { profile, safe } = useSafeRecipes();
  const { plan, checked, setSlot, setServings, clearSlot, clearDates, toggleChecked } = usePlan();
  const pantry = usePantry((s) => s.items);
  const push = useToast((s) => s.push);
  const dates = useMemo(() => weekDates(), []);
  const today = isoDate(new Date());
  const have = useMemo(() => new Map(pantry.filter((p) => !p.expiry || p.expiry >= today).map((p) => [p.ingredientId, p.qty])), [pantry, today]);
  const list = useMemo(() => shoppingList(plan, dates, have), [plan, dates, have]);
  const spend = weeklyCost(plan, dates);
  const buyCost = list.reduce((t, l) => t + l.cost, 0);

  function autofill() {
    let n = 0; let prev = "";
    for (const d of dates) for (const slot of SLOTS) {
      if (plan[d]?.[slot]) continue;
      const pool = safe.filter((r) => r.mealTypes.includes(slot) && (profile.budgetPerMeal >= BUDGET_NONE || costPerServing(r) <= profile.budgetPerMeal) && r.id !== prev);
      if (!pool.length) continue;
      const r = pool[Math.floor(Math.random() * pool.length)]; setSlot(d, slot, r.id, 1); prev = r.id; n++;
    }
    push(n ? `Filled ${n} meals within your budget` : "Nothing to fill. Check your settings.", n ? "success" : "info");
  }
  async function copy() {
    const text = list.map((l) => `${ingredientName(INGREDIENT_MAP[l.ingredientId], profile.lang)}: ${l.buy} ${UNIT_LABEL[INGREDIENT_MAP[l.ingredientId].unit]}`).join("\n");
    try { await navigator.clipboard.writeText(text); push("Shopping list copied", "success"); } catch { push("Couldn't copy on this browser", "error"); }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Meal Plan" subtitle="Plan the week, shop once, spend less." />
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div><p className="text-sm text-muted">Estimated spend this week</p><p className="font-display text-2xl font-semibold">~₹{spend}</p></div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={autofill}><Shuffle className="h-4 w-4" aria-hidden />Auto-fill</Button>
          <Button variant="ghost" size="sm" onClick={() => { clearDates(dates); push("Week cleared"); }}><Trash2 className="h-4 w-4" aria-hidden />Clear</Button>
        </div>
      </Card>

      <div className="grid gap-3 md:grid-cols-2">
        {dates.map((d) => (
          <Card key={d} className="min-w-0 space-y-2 p-4">
            <h2 className="font-medium">{d === today ? "Today" : new Date(d + "T00:00").toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" })}</h2>
            {SLOTS.map((slot) => {
              const e = plan[d]?.[slot];
              return (
                <div key={slot} className="flex items-center gap-2">
                  <span className="w-20 shrink-0 text-xs text-muted">{LABEL[slot]}</span>
                  <select aria-label={`${LABEL[slot]} on ${d}`} value={e?.recipeId ?? ""} className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-surface px-2 text-sm"
                    onChange={(ev) => (ev.target.value ? setSlot(d, slot, ev.target.value, e?.servings ?? 1) : clearSlot(d, slot))}>
                    <option value="">Not planned</option>
                    {safe.filter((r) => r.mealTypes.includes(slot) || r.id === e?.recipeId).map((r) => <option key={r.id} value={r.id}>{r.name} (~₹{costPerServing(r)})</option>)}
                  </select>
                  {e && RECIPE_MAP[e.recipeId] && (
                    <select aria-label="Servings" value={e.servings} onChange={(ev) => setServings(d, slot, Number(ev.target.value))} className="h-10 w-14 rounded-lg border border-line bg-surface px-1 text-sm">
                      {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}×</option>)}
                    </select>
                  )}
                </div>
              );
            })}
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <div><h2 className="font-display text-xl font-semibold">Shopping list</h2><p className="text-sm text-muted">After subtracting your pantry. Basics like salt and oil are not listed.</p></div>
          {list.length > 0 && <Button variant="ghost" size="sm" onClick={copy}><Copy className="h-4 w-4" aria-hidden />Copy</Button>}
        </div>
        {list.length === 0 ? <p className="text-sm text-muted">Nothing to buy yet. Plan some meals above.</p> : (
          <>
            <ul className="space-y-1.5">
              {list.map((l) => { const info = INGREDIENT_MAP[l.ingredientId]; const on = checked.includes(l.ingredientId); return (
                <li key={l.ingredientId}>
                  <label className="flex cursor-pointer items-center gap-3 py-1">
                    <input type="checkbox" checked={on} onChange={() => toggleChecked(l.ingredientId)} className="h-5 w-5 accent-[rgb(var(--leaf))]" />
                    <span className={on ? "flex-1 text-muted line-through" : "flex-1"}>{ingredientName(info, profile.lang)}</span>
                    <span className="text-sm tabular-nums text-muted">{l.buy} {UNIT_LABEL[info.unit]} · ~₹{l.cost}</span>
                  </label>
                </li>); })}
            </ul>
            <p className="mt-3 text-sm">Estimated to buy: <span className="font-medium">~₹{buyCost}</span> <span className="text-muted">(rough estimate)</span></p>
          </>
        )}
      </Card>
    </div>
  );
}
