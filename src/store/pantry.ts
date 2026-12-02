"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { INGREDIENT_MAP } from "@/data/ingredients";
import type { PantryItem } from "@/types";

interface PantryState {
  items: PantryItem[];
  add: (ingredientId: string, qty: number, expiry?: string) => void;
  setQty: (id: string, qty: number) => void;
  setExpiry: (id: string, expiry: string) => void;
  remove: (id: string) => void;
}

export const usePantry = create<PantryState>()(
  persist(
    (set) => ({
      items: [],
      add: (ingredientId, qty, expiry) => set((s) => {
        const info = INGREDIENT_MAP[ingredientId];
        if (!info) return s;
        const ex = s.items.find((i) => i.ingredientId === ingredientId);
        if (ex) return { items: s.items.map((i) => i === ex ? { ...i, qty: i.qty + qty, expiry: expiry || i.expiry } : i) };
        return { items: [...s.items, { id: `${ingredientId}-${Date.now().toString(36)}`, ingredientId, qty, lowAt: Math.max(1, Math.round(info.defaultQty * 0.25)), expiry: expiry || undefined }] };
      }),
      setQty: (id, qty) => set((s) => ({ items: s.items.map((i) => i.id === id ? { ...i, qty: Math.max(0, qty) } : i) })),
      setExpiry: (id, expiry) => set((s) => ({ items: s.items.map((i) => i.id === id ? { ...i, expiry: expiry || undefined } : i) })),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
    }),
    { name: "wc-pantry", version: 1 }
  )
);
