import type { Equipment } from "@/types";
import { BUDGET_MAX_SENTINEL } from "@/data/options";

export type KitchenMode = "hostel" | "regular";

/** Hostel mode = no stove (gas/induction). Recipes needing a stove must never be shown. */
export function kitchenMode(equipment: Equipment[]): KitchenMode {
  return equipment.includes("gas") || equipment.includes("induction") ? "regular" : "hostel";
}

export function formatBudget(n: number): string {
  return n >= BUDGET_MAX_SENTINEL ? "₹100+" : `Under ₹${n}`;
}
