"use client";
import { create } from "zustand";

export interface ToastItem { id: number; message: string; tone: "info" | "success" | "error" }
interface ToastState {
  items: ToastItem[];
  push: (message: string, tone?: ToastItem["tone"]) => void;
  dismiss: (id: number) => void;
}
let nextId = 1;

export const useToast = create<ToastState>((set, get) => ({
  items: [],
  push: (message, tone = "info") => {
    const id = nextId++;
    set((s) => ({ items: [...s.items.slice(-2), { id, message, tone }] }));
    setTimeout(() => get().dismiss(id), 3500);
  },
  dismiss: (id) => set((s) => ({ items: s.items.filter((t) => t.id !== id) })),
}));
