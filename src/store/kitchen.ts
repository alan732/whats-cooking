"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { INGREDIENT_MAP } from "@/data/ingredients";

export interface SelectedIngredient { id: string; qty: number }
interface KitchenState {
  selected: SelectedIngredient[];
  add: (id: string) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void; // qty <= 0 removes
  clear: () => void;
}

/** Ingredients the user says they have right now (what "What can I cook?" uses). */
export const useKitchen = create<KitchenState>()(
  persist(
    (set) => ({
      selected: [],
      add: (id) => set((s) => {
        const info = INGREDIENT_MAP[id];
        if (!info || s.selected.some((x) => x.id === id)) return s;
        return { selected: [...s.selected, { id, qty: info.defaultQty }] };
      }),
      remove: (id) => set((s) => ({ selected: s.selected.filter((x) => x.id !== id) })),
      setQty: (id, qty) => set((s) => ({
        selected: qty <= 0 ? s.selected.filter((x) => x.id !== id) : s.selected.map((x) => (x.id === id ? { ...x, qty } : x)),
      })),
      clear: () => set({ selected: [] }),
    }),
    { name: "wc-kitchen", version: 1 }
  )
);
