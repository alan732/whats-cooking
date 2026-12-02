import type { AiRecipe } from "./schema";

const ALLERGEN_WORDS: Record<string, string[]> = {
  peanut: ["peanut", "groundnut"], treeNut: ["almond", "cashew", "walnut", "pistachio", "hazelnut", "pecan"],
  milk: ["milk", "curd", "yogurt", "yoghurt", "paneer", "butter", "ghee", "cheese", "cream", "dahi"], egg: ["egg", "eggs", "mayonnaise"],
  gluten: ["wheat", "atta", "maida", "bread", "pasta", "noodles", "semolina", "sooji", "rava", "oats", "barley"], soy: ["soy", "soya", "tofu"],
  fish: ["fish", "tuna", "salmon", "anchovy"], shellfish: ["prawn", "prawns", "shrimp", "crab", "lobster"], sesame: ["sesame", "til", "tahini"], mustard: ["mustard", "rai"],
};
const MEAT = ["chicken", "mutton", "lamb", "beef", "pork", "bacon", "ham", "meat", "keema"];
const FISH = ["fish", "tuna", "salmon", "prawn", "prawns", "shrimp", "crab", "anchovy"];
const DAIRY_ETC = ["milk", "curd", "yogurt", "yoghurt", "paneer", "butter", "ghee", "cheese", "cream", "honey", "dahi"];
const word = (text: string, w: string) => new RegExp(`\\b${w}\\b`, "i").test(text);
const anyWord = (text: string, ws: string[]) => ws.some((w) => word(text, w));

/** Reasons an AI recipe must be rejected for this user. Empty = passed our checks (NOT a guarantee of safety). */
export function violations(r: AiRecipe, ctx: { diet: string; allergies: string[]; equipment: string[] }): string[] {
  const out: string[] = [];
  const names = r.ingredients.map((i) => i.name).join(" , ") + " , " + r.name;
  for (const a of ctx.allergies) {
    const words = ALLERGEN_WORDS[a] ?? [a.toLowerCase()];
    if (anyWord(names, words)) out.push(`allergy:${a}`);
  }
  const nonVeg = anyWord(names, MEAT) || anyWord(names, FISH);
  if (ctx.diet === "vegan" && (nonVeg || anyWord(names, DAIRY_ETC) || word(names, "egg") || word(names, "eggs"))) out.push("diet:vegan");
  if (ctx.diet === "veg" && (nonVeg || word(names, "egg") || word(names, "eggs"))) out.push("diet:vegetarian");
  if (ctx.diet === "egg" && nonVeg) out.push("diet:eggetarian");
  if (ctx.diet === "pesc" && (anyWord(names, MEAT) || word(names, "egg") || word(names, "eggs"))) out.push("diet:pescatarian");

  const text = r.steps.join(" ") + " " + r.equipment.join(" ");
  const has = new Set(ctx.equipment);
  if (!has.has("gas") && !has.has("induction") && /\b(stove|stovetop|gas|induction|tawa|kadai|skillet|saucepan|frying pan)\b/i.test(text)) out.push("equipment:stove");
  if (!has.has("oven") && /\b(oven|bake|baking)\b/i.test(text)) out.push("equipment:oven");
  if (!has.has("microwave") && /\bmicrowave\b/i.test(text)) out.push("equipment:microwave");
  if (!has.has("airFryer") && /\bair[- ]fryer\b/i.test(text)) out.push("equipment:airFryer");
  if (!has.has("riceCooker") && /\brice cooker\b/i.test(text)) out.push("equipment:riceCooker");
  return out;
}
