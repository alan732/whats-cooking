"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserProfile } from "@/types";

export const DEFAULT_PROFILE: UserProfile = {
  onboarded: false,
  name: "",
  living: "hostel",
  equipment: [],
  diet: "veg",
  allergies: [],
  customAllergies: [],
  dislikes: [],
  cuisines: [],
  experience: "beginner",
  budgetPerMeal: 50,
  timePref: "under20",
  theme: "system",
  lang: "en",
  notifications: { meal: false, expiry: false, weekly: false },
};

interface ProfileState {
  profile: UserProfile;
  update: (patch: Partial<UserProfile>) => void;
  reset: () => void;
}

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      profile: DEFAULT_PROFILE,
      update: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      reset: () => set({ profile: DEFAULT_PROFILE }),
    }),
    { name: "wc-profile", version: 1 }
  )
);
