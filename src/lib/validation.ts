import { z } from "zod";

export const nameSchema = z.string().trim().min(1, "Please enter a name").max(30, "Keep it under 30 characters");
export const customAllergySchema = z.string().trim().min(2, "Too short").max(30, "Too long");
export const customBudgetSchema = z.coerce.number().int("Whole rupees only").min(10, "Minimum ₹10").max(999, "Maximum ₹999");

export const MAX_CUSTOM_ALLERGIES = 10;
