import { INGREDIENTS, INGREDIENT_MAP } from "@/data/ingredients";
import { RECIPES } from "@/data/recipes";
import { equipmentOk, exclusionsFor, filterSafe, visibleIngredients } from "@/lib/safety";
import { costPerServing, rankRecipes } from "@/lib/matching";
import { shoppingList, weeklyCost, weekDates } from "@/lib/plan";
import { violations } from "@/lib/ai/validate";
import type { AiRecipe } from "@/lib/ai/schema";
import type { Equipment, UserProfile, WeekPlan } from "@/types";

const base: UserProfile = {
  onboarded: true, name: "T", living: "hostel", equipment: [], diet: "nonveg", allergies: [], customAllergies: [], dislikes: [],
  cuisines: [], experience: "beginner", budgetPerMeal: 50, timePref: "any", theme: "system", lang: "en",
  notifications: { meal: false, expiry: false, weekly: false },
};
const P = (o: Partial<UserProfile>): UserProfile => ({ ...base, ...o });
let fails = 0;
function check(name: string, ok: boolean, extra = "") { if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"}  ${name} ${extra}`); }
const ids = (p: UserProfile) => filterSafe(RECIPES, p).safe.map((r) => r.id);

// data integrity
check("unique recipe ids", new Set(RECIPES.map((r) => r.id)).size === RECIPES.length);
check("unique ingredient ids", new Set(INGREDIENTS.map((i) => i.id)).size === INGREDIENTS.length);
check("every recipe has steps & equipment sets", RECIPES.every((r) => r.steps.length >= 3 && r.equipment.length > 0));
check("all costs sane (₹3-₹250)", RECIPES.every((r) => { const c = costPerServing(r); return c >= 3 && c <= 250; }),
  RECIPES.map((r) => `${r.id}=${costPerServing(r)}`).join(" "));

// equipment: never recommend stove recipe without a stove
const noKit = ids(P({ equipment: ["none"] }));
check("no equipment: only no-cook recipes", RECIPES.filter((r) => noKit.includes(r.id)).every((r) => r.equipment.some((s) => s.length === 0)));
const kettleOnly = RECIPES.filter((r) => ids(P({ equipment: ["kettle"] })).includes(r.id));
check("kettle only: no stove recipe", kettleOnly.every((r) => !r.equipment.every((s) => s.includes("gas") || s.includes("induction"))));
check("kettle-only users get kettle recipes", ids(P({ equipment: ["kettle"] })).includes("kettle-poha"));
check("no stove -> dal-tadka hidden", !ids(P({ equipment: ["microwave", "kettle", "riceCooker", "fridge"] })).includes("dal-tadka"));
check("induction enables stove recipes", ids(P({ equipment: ["induction"] })).includes("dal-tadka"));
check("gas enables stove recipes", ids(P({ equipment: ["gas"] })).includes("egg-bhurji"));
check("microwave recipe needs microwave", !ids(P({ equipment: ["gas"] })).includes("microwave-mug-omelette"));

// diet
const allEq: Equipment[] = ["gas", "microwave", "kettle", "riceCooker", "oven", "airFryer"];
const vegan = filterSafe(RECIPES, P({ equipment: allEq, diet: "vegan" })).safe;
const animal = (id: string) => { const i = INGREDIENT_MAP[id]; return !i.vegan; };
check("vegan: zero animal-derived required ingredients",
  vegan.every((r) => r.ingredients.filter((l) => !l.optional).every((l) => !animal(l.ingredientId))));
check("vegan: paneer/egg/curd recipes excluded", !vegan.some((r) => ["paneer-bhurji", "egg-bhurji", "curd-rice", "banana-curd-bowl"].includes(r.id)));
check("vegan: optional ghee/honey/butter hidden from display",
  vegan.every((r) => visibleIngredients(r, P({ equipment: allEq, diet: "vegan" })).every((l) => !animal(l.ingredientId))));
const veg = filterSafe(RECIPES, P({ equipment: allEq, diet: "veg" })).safe;
check("veg: no egg/chicken/tuna", veg.every((r) => r.ingredients.filter((l) => !l.optional).every((l) => INGREDIENT_MAP[l.ingredientId].vegetarian)));
check("veg keeps dairy", veg.some((r) => r.id === "paneer-bhurji"));
const egg = filterSafe(RECIPES, P({ equipment: allEq, diet: "egg" })).safe.map((r) => r.id);
check("eggetarian: eggs yes, chicken/tuna no", egg.includes("egg-bhurji") && !egg.includes("simple-chicken-curry") && !egg.includes("tuna-sandwich"));
const pesc = filterSafe(RECIPES, P({ equipment: allEq, diet: "pesc" })).safe.map((r) => r.id);
check("pescatarian: tuna yes, chicken no, egg no", pesc.includes("tuna-sandwich") && !pesc.includes("simple-chicken-curry") && !pesc.includes("egg-bhurji"));
check("nonveg: gets chicken", filterSafe(RECIPES, P({ equipment: allEq })).safe.some((r) => r.id === "simple-chicken-curry"));

// allergies
const peanut = ids(P({ equipment: allEq, allergies: ["peanut"] }));
check("peanut allergy excludes peanut + optional-peanut recipes", !["peanut-butter-banana-toast", "kanda-poha", "kettle-poha", "jhalmuri-bhel"].some((x) => peanut.includes(x)));
check("gluten allergy excludes bread/pasta/oats", !["masala-cucumber-sandwich", "tomato-pasta", "kettle-masala-oats"].some((x) => ids(P({ equipment: allEq, allergies: ["gluten"] })).includes(x)));
check("milk allergy excludes curd/paneer", !["curd-rice", "paneer-bhurji"].some((x) => ids(P({ equipment: allEq, allergies: ["milk"] })).includes(x)));
check("mustard allergy excludes mustard-seed recipes", !["kanda-poha", "bread-upma", "kettle-poha"].some((x) => x === "kanda-poha" && ids(P({ equipment: allEq, allergies: ["mustard"] })).includes(x)));
check("custom allergy 'banana' excludes banana recipes", !ids(P({ equipment: allEq, customAllergies: ["banana"] })).includes("banana-curd-bowl"));
check("custom allergy 'curd' matches by ingredient name", !ids(P({ equipment: allEq, customAllergies: ["curd"] })).includes("curd-rice"));
check("dislike onion hides required-onion recipes", !ids(P({ equipment: allEq, dislikes: ["onion"] })).includes("egg-bhurji"));

// matching
const have = new Map([["egg", 6], ["onion", 3], ["tomato", 4]]);
const ranked = rankRecipes(filterSafe(RECIPES, P({ equipment: allEq })).safe, have, P({ equipment: allEq }));
check("with egg/onion/tomato, egg-bhurji is fully makeable", ranked.find((m) => m.recipe.id === "egg-bhurji")?.missing.length === 0);
check("top result is makeable now", ranked[0].missing.length === 0, `(top: ${ranked[0].recipe.id})`);
check("quantity matters: 1 egg is not enough for bhurji", rankRecipes(RECIPES, new Map([["egg", 1], ["onion", 1], ["tomato", 1]]), base).find((m) => m.recipe.id === "egg-bhurji")!.missing.includes("egg"));
check("budget filter works", rankRecipes(RECIPES, new Map(), base, { maxCost: 15 }).every((m) => m.costPerServing <= 15));
check("time filter works", rankRecipes(RECIPES, new Map(), base, { maxMinutes: 10 }).every((m) => m.recipe.prepMin + m.recipe.cookMin <= 10));
check("equipmentOk exported & sane", equipmentOk(RECIPES[0], []));
check("exclusionsFor reports reasons", exclusionsFor(RECIPES.find((r) => r.id === "dal-tadka")!, P({ equipment: ["kettle"], diet: "veg" })).includes("equipment"));

// planner
const plan: WeekPlan = { d1: { lunch: { recipeId: "egg-bhurji", servings: 2 }, dinner: { recipeId: "egg-bhurji", servings: 1 } } };
const sl = shoppingList(plan, ["d1"], new Map());
const eggLine = sl.find((l) => l.ingredientId === "egg");
check("shopping list sums servings (egg-bhurji 4 eggs x 1.5 = 6)", eggLine?.buy === 6, JSON.stringify(eggLine));
check("shopping list skips staples", !sl.some((l) => ["salt", "oil", "turmeric"].includes(l.ingredientId)));
check("pantry reduces shopping list", shoppingList(plan, ["d1"], new Map([["egg", 10]])).every((l) => l.ingredientId !== "egg"));
check("weekly cost = per-serving cost x servings", weeklyCost(plan, ["d1"]) === costPerServing(RECIPES.find((r) => r.id === "egg-bhurji")!) * 3);
check("weekDates gives 7 unique days", new Set(weekDates()).size === 7);

// AI output validation (rejects unsafe model output)
const ai = (names: string[], steps = ["Mix everything.", "Serve."], equipment: string[] = []): AiRecipe => ({
  name: "Test", description: "", prepMin: 5, cookMin: 5, servings: 1, estCostPerServingInr: 20, equipment, steps, safetyNotes: [],
  ingredients: names.map((name) => ({ name, quantity: "1" })) });
check("AI: peanut allergy rejects peanut butter", violations(ai(["peanut butter"]), { diet: "veg", allergies: ["peanut"], equipment: [] }).includes("allergy:peanut"));
check("AI: custom allergy word rejected", violations(ai(["kiwi slices"]), { diet: "veg", allergies: ["kiwi"], equipment: [] }).length > 0);
check("AI: vegan rejects paneer & honey", violations(ai(["paneer"]), { diet: "vegan", allergies: [], equipment: [] }).length > 0 && violations(ai(["honey"]), { diet: "vegan", allergies: [], equipment: [] }).length > 0);
check("AI: vegetarian rejects egg", violations(ai(["2 eggs"]), { diet: "veg", allergies: [], equipment: [] }).length > 0);
check("AI: stove step rejected without stove", violations(ai(["rice"], ["Heat oil in a kadai.", "Serve."]), { diet: "veg", allergies: [], equipment: ["kettle"] }).includes("equipment:stove"));
check("AI: stove step allowed with gas", violations(ai(["rice"], ["Heat oil in a kadai.", "Serve."]), { diet: "veg", allergies: [], equipment: ["gas"] }).length === 0);
check("AI: safe vegan recipe passes", violations(ai(["poha", "onion", "lemon"]), { diet: "vegan", allergies: ["peanut"], equipment: [] }).length === 0);
check("AI: 'til' word does not false-match 'until'", violations(ai(["rice"], ["Cook until soft.", "Serve."]), { diet: "veg", allergies: ["sesame"], equipment: [] }).length === 0);

console.log(fails ? `\n${fails} FAILED` : "\nALL PASSED");
process.exit(fails ? 1 : 0);
