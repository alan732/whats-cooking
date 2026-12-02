import { INGREDIENT_MAP } from "@/data/ingredients";
import type { MealType, Recipe, RecipeMatch, TimePref, UserProfile } from "@/types";
import { BUDGET_NONE } from "./constants";

export type HaveMap = Map<string, number>; // ingredientId -> quantity owned

export const totalMinutes = (r: Recipe) => r.prepMin + r.cookMin;

export function timeLimit(t: TimePref): number {
  return t === "under10" ? 10 : t === "under20" ? 20 : t === "under40" ? 40 : Infinity;
}

/** Rough cost per serving in INR from estimated ingredient prices (optional items excluded). */
export function costPerServing(r: Recipe): number {
  const total = r.ingredients.reduce((sum, l) => {
    if (l.optional) return sum;
    return sum + l.qty * (INGREDIENT_MAP[l.ingredientId]?.pricePerUnit ?? 0);
  }, 0);
  return Math.max(1, Math.round(total / r.servings));
}

/** Core ingredients = required, non-staple. Staples (salt, oil, basic spices) are assumed on hand. */
export function evaluate(r: Recipe, have: HaveMap): { have: string[]; missing: string[] } {
  const core = r.ingredients.filter((l) => !l.optional && !l.pantryStaple);
  const h: string[] = [], m: string[] = [];
  for (const l of core) ((have.get(l.ingredientId) ?? 0) >= l.qty ? h : m).push(l.ingredientId);
  return { have: h, missing: m };
}

export interface RankOptions { maxCost?: number; maxMinutes?: number; meal?: MealType }

export function rankRecipes(recipes: Recipe[], have: HaveMap, p: UserProfile, o: RankOptions = {}): RecipeMatch[] {
  const hasSelection = have.size > 0;
  const out: RecipeMatch[] = [];
  for (const recipe of recipes) {
    const cost = costPerServing(recipe);
    if (o.maxCost !== undefined && o.maxCost < BUDGET_NONE && cost > o.maxCost) continue;
    if (o.maxMinutes !== undefined && totalMinutes(recipe) > o.maxMinutes) continue;
    if (o.meal && !recipe.mealTypes.includes(o.meal)) continue;

    const ev = evaluate(recipe, have);
    const coreCount = ev.have.length + ev.missing.length;
    let score = hasSelection ? (coreCount === 0 ? 100 : (ev.have.length / coreCount) * 100) - ev.missing.length * 3 : 50;
    if (p.cuisines.includes(recipe.cuisine as never)) score += 8;
    if (totalMinutes(recipe) <= timeLimit(p.timePref)) score += 6;
    if (p.experience === "beginner" && recipe.difficulty === "hard") score -= 12;
    if (p.experience === "beginner" && recipe.difficulty === "medium") score -= 3;
    score -= cost / 20; // gentle preference for cheaper meals
    out.push({ recipe, score, have: ev.have, missing: ev.missing, costPerServing: cost });
  }
  return out.sort((a, b) => b.score - a.score);
}
