import { EQUIPMENT_OPTIONS, labelOf } from "@/data/options";
import type { Difficulty, Equipment, Recipe } from "@/types";

export const DIFFICULTY_LABEL: Record<Difficulty, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };

/** Equipment this user would actually use for the recipe (first satisfied set). */
export function equipmentLabel(recipe: Recipe, owned: Equipment[]): string {
  const have = new Set(owned);
  const set = recipe.equipment.find((s) => s.every((e) => have.has(e))) ?? recipe.equipment[0];
  return set.length === 0 ? "No equipment" : set.map((e) => labelOf(EQUIPMENT_OPTIONS, e)).join(" + ");
}

export const formatCost = (n: number) => `~₹${n}`;
