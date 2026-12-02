import { INGREDIENT_MAP } from "@/data/ingredients";
import { RECIPE_MAP } from "@/data/recipes";
import type { MealType, WeekPlan } from "@/types";
import { costPerServing } from "./matching";

export const SLOTS: MealType[] = ["breakfast", "lunch", "dinner"];

export const isoDate = (d: Date) => d.toLocaleDateString("en-CA"); // YYYY-MM-DD in local time

export function weekDates(start = new Date()): string[] {
  return Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return isoDate(d); });
}

export interface ShopLine { ingredientId: string; need: number; buy: number; cost: number }

/** Ingredients to buy for planned meals, minus what the pantry already holds. Staples and optional items are skipped. */
export function shoppingList(plan: WeekPlan, dates: string[], pantry: Map<string, number>): ShopLine[] {
  const need = new Map<string, number>();
  for (const date of dates) for (const slot of SLOTS) {
    const e = plan[date]?.[slot]; const r = e && RECIPE_MAP[e.recipeId];
    if (!e || !r) continue;
    const f = e.servings / r.servings;
    for (const l of r.ingredients) if (!l.optional && !l.pantryStaple) need.set(l.ingredientId, (need.get(l.ingredientId) ?? 0) + l.qty * f);
  }
  return [...need].map(([ingredientId, n]) => {
    const buy = Math.max(0, +(n - (pantry.get(ingredientId) ?? 0)).toFixed(1));
    return { ingredientId, need: +n.toFixed(1), buy, cost: Math.round(buy * (INGREDIENT_MAP[ingredientId]?.pricePerUnit ?? 0)) };
  }).filter((l) => l.buy > 0).sort((a, b) => a.ingredientId.localeCompare(b.ingredientId));
}

export function weeklyCost(plan: WeekPlan, dates: string[]): number {
  let t = 0;
  for (const date of dates) for (const slot of SLOTS) {
    const e = plan[date]?.[slot]; const r = e && RECIPE_MAP[e.recipeId];
    if (e && r) t += costPerServing(r) * e.servings;
  }
  return t;
}
