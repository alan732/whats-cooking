import { z } from "zod";

export const aiRequestSchema = z.object({
  ingredients: z.array(z.string().trim().min(1).max(40)).min(1).max(30),
  diet: z.enum(["veg", "vegan", "egg", "nonveg", "pesc"]),
  allergies: z.array(z.string().trim().min(1).max(30)).max(25),
  equipment: z.array(z.string().max(20)).max(12),
  maxCostInr: z.number().min(10).max(1000),
  maxMinutes: z.number().min(5).max(300),
});
export type AiRequest = z.infer<typeof aiRequestSchema>;

export const aiRecipeSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(300),
  prepMin: z.number().int().min(0).max(240),
  cookMin: z.number().int().min(0).max(240),
  servings: z.number().int().min(1).max(12),
  estCostPerServingInr: z.number().min(0).max(2000),
  equipment: z.array(z.string().max(40)).max(8),
  ingredients: z.array(z.object({ name: z.string().min(1).max(60), quantity: z.string().max(40) })).min(1).max(30),
  steps: z.array(z.string().min(2).max(400)).min(2).max(20),
  safetyNotes: z.array(z.string().max(200)).max(5).default([]),
});
export type AiRecipe = z.infer<typeof aiRecipeSchema>;

export const detectRequestSchema = z.object({ image: z.string().max(6_000_000), mime: z.enum(["image/jpeg", "image/png", "image/webp"]) });
export const detectResponseSchema = z.object({ ingredients: z.array(z.string().trim().min(1).max(40)).max(40) });
