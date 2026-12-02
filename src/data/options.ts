import {
  BedDouble, Building2, Users, Home, MapPin, Ban, Snowflake, Flame, Zap, Coffee, Waves,
  Soup, Cookie, Wind, Leaf, Sprout, Egg, Beef, Fish, type LucideIcon,
} from "lucide-react";
import type {
  Allergen, Cuisine, Diet, Equipment, Experience, Living, TimePref,
} from "@/types";

export interface Option<T extends string> { id: T; label: string; hint?: string; icon?: LucideIcon }

export const LIVING_OPTIONS: Option<Living>[] = [
  { id: "hostel", label: "Hostel", hint: "Shared rooms, limited kitchen", icon: BedDouble },
  { id: "pg", label: "PG", hint: "Paying guest, shared kitchen", icon: Building2 },
  { id: "shared", label: "Shared apartment", hint: "Flatmates and a kitchen", icon: Users },
  { id: "home", label: "At home", hint: "Family kitchen", icon: Home },
  { id: "other", label: "Other", icon: MapPin },
];

export const EQUIPMENT_OPTIONS: Option<Equipment>[] = [
  { id: "none", label: "None", hint: "No cooking equipment", icon: Ban },
  { id: "fridge", label: "Refrigerator", icon: Snowflake },
  { id: "gas", label: "Gas stove", icon: Flame },
  { id: "induction", label: "Induction", icon: Zap },
  { id: "kettle", label: "Electric kettle", icon: Coffee },
  { id: "microwave", label: "Microwave", icon: Waves },
  { id: "riceCooker", label: "Rice cooker", icon: Soup },
  { id: "oven", label: "Oven", icon: Cookie },
  { id: "airFryer", label: "Air fryer", icon: Wind },
];

export const DIET_OPTIONS: Option<Diet>[] = [
  { id: "veg", label: "Vegetarian", hint: "No meat, fish or eggs", icon: Leaf },
  { id: "vegan", label: "Vegan", hint: "No animal products: no dairy, eggs, honey or ghee", icon: Sprout },
  { id: "egg", label: "Eggetarian", hint: "Vegetarian plus eggs", icon: Egg },
  { id: "nonveg", label: "Non-vegetarian", hint: "Includes meat and fish", icon: Beef },
  { id: "pesc", label: "Pescatarian", hint: "Vegetarian plus fish and seafood", icon: Fish },
];

export const ALLERGEN_OPTIONS: Option<Allergen>[] = [
  { id: "peanut", label: "Peanuts" },
  { id: "treeNut", label: "Tree nuts" },
  { id: "milk", label: "Milk / dairy" },
  { id: "egg", label: "Eggs" },
  { id: "gluten", label: "Gluten (wheat)" },
  { id: "soy", label: "Soy" },
  { id: "fish", label: "Fish" },
  { id: "shellfish", label: "Shellfish" },
  { id: "sesame", label: "Sesame" },
  { id: "mustard", label: "Mustard" },
];

export const CUISINE_OPTIONS: Option<Cuisine>[] = [
  { id: "northIndian", label: "North Indian" },
  { id: "southIndian", label: "South Indian" },
  { id: "gujarati", label: "Gujarati" },
  { id: "streetFood", label: "Street food" },
  { id: "chinese", label: "Indo-Chinese" },
  { id: "italian", label: "Italian" },
  { id: "continental", label: "Continental" },
  { id: "mexican", label: "Mexican" },
];

export const EXPERIENCE_OPTIONS: Option<Experience>[] = [
  { id: "beginner", label: "Beginner", hint: "I'm just starting out" },
  { id: "intermediate", label: "Intermediate", hint: "I can follow most recipes" },
  { id: "confident", label: "Confident", hint: "I cook regularly" },
];

export const TIME_OPTIONS: Option<TimePref>[] = [
  { id: "under10", label: "Under 10 min", hint: "Super quick" },
  { id: "under20", label: "Under 20 min", hint: "Weekday friendly" },
  { id: "under40", label: "Under 40 min", hint: "A proper meal" },
  { id: "any", label: "No rush", hint: "I enjoy cooking" },
];

/** Budget presets in INR per meal. 1000 is the sentinel for "₹100+". */
export const BUDGET_MAX_SENTINEL = 1000;
export const BUDGET_PRESETS: { value: number; label: string }[] = [
  { value: 30, label: "Under ₹30" },
  { value: 50, label: "Under ₹50" },
  { value: 100, label: "Under ₹100" },
  { value: BUDGET_MAX_SENTINEL, label: "₹100+" },
];

export function labelOf<T extends string>(options: Option<T>[], id: T): string {
  return options.find((o) => o.id === id)?.label ?? id;
}
