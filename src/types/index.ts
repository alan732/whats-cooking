// Shared domain types for What's Cooking?

export type Equipment =
  | "none" | "fridge" | "gas" | "induction" | "kettle"
  | "microwave" | "riceCooker" | "oven" | "airFryer";

export type Living = "hostel" | "pg" | "shared" | "home" | "other";
export type Diet = "veg" | "vegan" | "egg" | "nonveg" | "pesc";
export type Allergen =
  | "peanut" | "treeNut" | "milk" | "egg" | "gluten"
  | "soy" | "fish" | "shellfish" | "sesame" | "mustard";
export type Cuisine =
  | "northIndian" | "southIndian" | "gujarati" | "streetFood"
  | "chinese" | "italian" | "continental" | "mexican";
export type Experience = "beginner" | "intermediate" | "confident";
export type TimePref = "under10" | "under20" | "under40" | "any";
export type Difficulty = "easy" | "medium" | "hard";
export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export type Theme = "light" | "dark" | "system";
export type Lang = "en" | "hi" | "gu";

export interface UserProfile {
  onboarded: boolean;
  name: string;
  living: Living;
  equipment: Equipment[];
  diet: Diet;
  allergies: Allergen[];
  customAllergies: string[];
  dislikes: string[];
  cuisines: Cuisine[];
  experience: Experience;
  budgetPerMeal: number; // INR; Infinity-like "100+" stored as 1000
  timePref: TimePref;
  theme: Theme;
  lang: Lang;
  notifications: { meal: boolean; expiry: boolean; weekly: boolean };
}

export interface IngredientInfo {
  id: string;
  name: string;
  hi?: string;
  gu?: string;
  category: "veg" | "fruit" | "grain" | "dairy" | "protein" | "spice" | "staple" | "snack" | "other";
  vegan: boolean;       // no animal-derived content
  vegetarian: boolean;  // no meat/fish/egg
  containsEgg?: boolean;
  allergens: Allergen[];
  unit: "g" | "ml" | "pcs" | "tbsp" | "tsp" | "cup" | "slice";
  pricePerUnit: number; // rough INR estimate per unit
  defaultQty: number;   // quantity assumed when the user adds it
}

export interface RecipeIngredient {
  ingredientId: string;
  qty: number;
  unit: IngredientInfo["unit"];
  optional?: boolean;
  pantryStaple?: boolean; // salt, oil, etc. assumed present but shown in lists
}

export interface RecipeStep {
  text: string;
  timerSeconds?: number;
  warning?: string; // e.g. microwave or food-safety note
}

export interface Substitution {
  ingredientId: string;
  alternatives: { ingredientId?: string; label: string; note?: string }[];
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  image: string;
  cuisine: Cuisine | "other";
  mealTypes: MealType[];
  difficulty: Difficulty;
  prepMin: number;
  cookMin: number;
  servings: number;
  equipment: Equipment[][]; // OR of ANDs: any one inner set is sufficient. [[]] = no-cook
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  substitutions: Substitution[];
  tags: ("hostel" | "noCook" | "quick" | "budget" | "leftover" | "highProtein")[];
  leftoverOf?: string[]; // ingredient ids this recipe rescues
  storageNote?: string;
  safetyNote?: string;
}

export interface PantryItem {
  id: string;
  ingredientId: string;
  qty: number;
  lowAt: number; // low-stock threshold
  expiry?: string; // ISO date
}

export interface PlanEntry { recipeId: string; servings: number }
export type WeekPlan = Record<string, Partial<Record<MealType, PlanEntry>>>; // key: YYYY-MM-DD

export interface Collection { id: string; name: string; recipeIds: string[] }
export interface HistoryEntry { recipeId: string; cookedAt: string }

// Output of the matching engine (Stage 5)
export interface RecipeMatch {
  recipe: Recipe;
  score: number;
  have: string[];
  missing: string[];
  costPerServing: number;
}
