import { INGREDIENT_MAP } from "@/data/ingredients";
import type { Diet, Equipment, IngredientInfo, Recipe, RecipeIngredient, UserProfile } from "@/types";

export type Exclusion = "equipment" | "diet" | "allergy" | "dislike";

/** True if ANY of the recipe's equipment sets is fully owned. An empty set means "no equipment needed". */
export function equipmentOk(recipe: Recipe, equipment: Equipment[]): boolean {
  const have = new Set(equipment);
  return recipe.equipment.some((set) => set.every((e) => have.has(e)));
}

/**
 * Diet rules, strict by design:
 * veg = no meat/fish/egg; vegan = no animal-derived ingredient (dairy, egg, honey, ghee...);
 * egg = vegetarian + eggs; pesc = vegetarian + fish/shellfish (eggs excluded, matching the onboarding hint).
 */
export function dietAllows(diet: Diet, ing: IngredientInfo): boolean {
  switch (diet) {
    case "vegan": return ing.vegan;
    case "veg": return ing.vegetarian;
    case "egg": return ing.vegetarian || !!ing.containsEgg;
    case "pesc": return ing.vegetarian || ing.allergens.includes("fish") || ing.allergens.includes("shellfish");
    case "nonveg": return true;
  }
}

function textMatches(term: string, ...names: string[]): boolean {
  const t = term.trim().toLowerCase();
  if (t.length < 2) return false;
  return names.some((n) => {
    const x = n.toLowerCase();
    return x.includes(t) || (x.length >= 3 && t.includes(x));
  });
}

/** Reasons a recipe must NOT be shown to this user. Empty array = safe to show. */
export function exclusionsFor(recipe: Recipe, p: UserProfile): Exclusion[] {
  const out = new Set<Exclusion>();
  if (!equipmentOk(recipe, p.equipment)) out.add("equipment");
  for (const line of recipe.ingredients) {
    const ing = INGREDIENT_MAP[line.ingredientId];
    if (!ing) continue;
    // Allergies are checked on every ingredient, optional ones included (strict).
    if (p.allergies.some((a) => ing.allergens.includes(a))) out.add("allergy");
    if (p.customAllergies.some((c) => textMatches(c, ing.name, recipe.name))) out.add("allergy");
    if (line.optional) continue; // optional items: diet/dislike can be skipped by the cook
    if (!dietAllows(p.diet, ing)) out.add("diet");
    if (p.dislikes.some((d) => textMatches(d, ing.name))) out.add("dislike");
  }
  return [...out];
}

export function filterSafe(recipes: Recipe[], p: UserProfile): { safe: Recipe[]; hidden: number } {
  const safe = recipes.filter((r) => exclusionsFor(r, p).length === 0);
  return { safe, hidden: recipes.length - safe.length };
}

/** Ingredient lines to display: hides optional extras that conflict with the user's diet or allergies. */
export function visibleIngredients(recipe: Recipe, p: UserProfile): RecipeIngredient[] {
  return recipe.ingredients.filter((line) => {
    if (!line.optional) return true;
    const ing = INGREDIENT_MAP[line.ingredientId];
    if (!ing) return false;
    return dietAllows(p.diet, ing) && !p.allergies.some((a) => ing.allergens.includes(a));
  });
}
