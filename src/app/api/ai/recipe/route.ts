import { NextResponse } from "next/server";
import { aiAvailable, geminiJSON, rateLimited } from "@/lib/ai/gemini";
import { aiRecipeSchema, aiRequestSchema } from "@/lib/ai/schema";
import { violations } from "@/lib/ai/validate";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!aiAvailable()) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  if (rateLimited(req)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const body = aiRequestSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const r = body.data;
  const prompt = `You are a careful cooking assistant for students in India. Create ONE recipe using mainly these ingredients: ${r.ingredients.join(", ")}.
Hard constraints: diet = ${r.diet}; NEVER include these allergens or anything derived from them: ${r.allergies.join(", ") || "none"};
available equipment ONLY: ${r.equipment.join(", ") || "none (no-cook only)"}; do not mention any other appliance;
cost under INR ${r.maxCostInr} per serving; total time under ${r.maxMinutes} minutes. Salt, oil and basic spices may be assumed.
Return ONLY JSON: {"name","description","prepMin","cookMin","servings","estCostPerServingInr","equipment":[],"ingredients":[{"name","quantity"}],"steps":[],"safetyNotes":[]}. Include food-safety notes where relevant (cooking temperatures, storage). Do not claim the recipe is allergen-safe.`;
  try {
    const parsed = aiRecipeSchema.safeParse(await geminiJSON([{ text: prompt }]));
    if (!parsed.success) return NextResponse.json({ error: "invalid_output" }, { status: 502 });
    const bad = violations(parsed.data, r);
    if (bad.length) return NextResponse.json({ error: "rejected", reasons: bad }, { status: 422 });
    return NextResponse.json({ recipe: parsed.data });
  } catch {
    return NextResponse.json({ error: "ai_failed" }, { status: 502 });
  }
}
