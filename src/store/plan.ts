"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MealType, WeekPlan } from "@/types";

interface PlanState {
  plan: WeekPlan;
  checked: string[];
  setSlot: (date: string, meal: MealType, recipeId: string, servings?: number) => void;
  setServings: (date: string, meal: MealType, servings: number) => void;
  clearSlot: (date: string, meal: MealType) => void;
  clearDates: (dates: string[]) => void;
  toggleChecked: (id: string) => void;
}

export const usePlan = create<PlanState>()(
  persist(
    (set) => ({
      plan: {}, checked: [],
      setSlot: (date, meal, recipeId, servings = 1) => set((s) => ({ plan: { ...s.plan, [date]: { ...s.plan[date], [meal]: { recipeId, servings } } } })),
      setServings: (date, meal, servings) => set((s) => {
        const e = s.plan[date]?.[meal]; if (!e) return s;
        return { plan: { ...s.plan, [date]: { ...s.plan[date], [meal]: { ...e, servings } } } };
      }),
      clearSlot: (date, meal) => set((s) => { const d = { ...s.plan[date] }; delete d[meal]; return { plan: { ...s.plan, [date]: d } }; }),
      clearDates: (dates) => set((s) => { const p = { ...s.plan }; dates.forEach((d) => delete p[d]); return { plan: p, checked: [] }; }),
      toggleChecked: (id) => set((s) => ({ checked: s.checked.includes(id) ? s.checked.filter((x) => x !== id) : [...s.checked, id] })),
    }),
    { name: "wc-plan", version: 1 }
  )
);
