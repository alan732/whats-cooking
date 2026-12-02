"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Collection, HistoryEntry } from "@/types";

interface LibraryState {
  saved: string[];
  recent: string[];
  history: HistoryEntry[];
  collections: Collection[];
  toggleSaved: (id: string) => void;
  addRecent: (id: string) => void;
  addHistory: (id: string) => void;
  createCollection: (name: string) => string;
  deleteCollection: (id: string) => void;
  toggleInCollection: (cid: string, rid: string) => void;
}

export const useLibrary = create<LibraryState>()(
  persist(
    (set) => ({
      saved: [], recent: [], history: [], collections: [],
      toggleSaved: (id) => set((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [id, ...s.saved] })),
      addRecent: (id) => set((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 12) })),
      addHistory: (id) => set((s) => ({ history: [{ recipeId: id, cookedAt: new Date().toISOString() }, ...s.history].slice(0, 100) })),
      createCollection: (name) => {
        const id = Date.now().toString(36);
        set((s) => ({ collections: [...s.collections, { id, name: name.trim().slice(0, 40), recipeIds: [] }] }));
        return id;
      },
      deleteCollection: (id) => set((s) => ({ collections: s.collections.filter((c) => c.id !== id) })),
      toggleInCollection: (cid, rid) => set((s) => ({
        collections: s.collections.map((c) => c.id !== cid ? c : { ...c, recipeIds: c.recipeIds.includes(rid) ? c.recipeIds.filter((x) => x !== rid) : [...c.recipeIds, rid] }),
      })),
    }),
    { name: "wc-library", version: 2 }
  )
);
