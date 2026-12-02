"use client";
import { useEffect, useRef, useState } from "react";
import { Camera, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { INGREDIENTS } from "@/data/ingredients";
import { BUDGET_NONE } from "@/lib/constants";
import { timeLimit } from "@/lib/matching";
import type { AiRecipe } from "@/lib/ai/schema";
import { useKitchen } from "@/store/kitchen";
import { useProfile } from "@/store/profile";
import { useToast } from "@/store/toast";
import { ALLERGEN_OPTIONS } from "@/data/options";

async function shrink(file: File): Promise<{ data: string; mime: "image/jpeg" }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return { data: c.toDataURL("image/jpeg", 0.8).split(",")[1], mime: "image/jpeg" };
}

export function AiPanel({ ingredientNames }: { ingredientNames: string[] }) {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [recipe, setRecipe] = useState<AiRecipe | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const file = useRef<HTMLInputElement>(null);
  const profile = useProfile((s) => s.profile);
  const add = useKitchen((s) => s.add);
  const push = useToast((s) => s.push);

  useEffect(() => { fetch("/api/ai/status").then((r) => r.json()).then((j) => setAvailable(!!j.available)).catch(() => setAvailable(false)); }, []);
  if (available === null) return null;
  if (!available) {
    return <p className="flex items-center gap-2 rounded-xl bg-sunken p-3 text-sm text-muted"><Sparkles className="h-4 w-4 shrink-0" aria-hidden />AI recipes and photo detection are unavailable: no Gemini API key is configured. Everything else works without it.</p>;
  }

  async function generate() {
    setBusy(true); setRecipe(null);
    try {
      const allergies = [...profile.allergies.map((a) => ALLERGEN_OPTIONS.find((o) => o.id === a)?.id ?? a), ...profile.customAllergies];
      const r = await fetch("/api/ai/recipe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        ingredients: ingredientNames, diet: profile.diet, allergies, equipment: profile.equipment.filter((e) => e !== "none"),
        maxCostInr: Math.min(profile.budgetPerMeal >= BUDGET_NONE ? 1000 : profile.budgetPerMeal, 1000), maxMinutes: Math.min(timeLimit(profile.timePref), 300),
      }) });
      const j = await r.json();
      if (r.status === 422) return push("The AI idea didn't fit your diet, allergies or equipment, so we discarded it. Try again.", "error");
      if (!r.ok) return push(r.status === 429 ? "Too many AI requests. Try later." : "AI is unavailable right now.", "error");
      setRecipe(j.recipe);
    } catch { push("Couldn't reach the AI service.", "error"); } finally { setBusy(false); }
  }

  async function detect(f: File) {
    setBusy(true);
    try {
      const img = await shrink(f);
      const r = await fetch("/api/ai/detect", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: img.data, mime: img.mime }) });
      if (!r.ok) return push("Couldn't analyse the photo.", "error");
      const j = await r.json(); setFound(j.ingredients); setPicked(j.ingredients);
    } catch { push("Couldn't read that image.", "error"); } finally { setBusy(false); }
  }

  const match = (n: string) => INGREDIENTS.find((i) => i.name.toLowerCase().includes(n.toLowerCase()) || n.toLowerCase().includes(i.name.toLowerCase().split(" (")[0]));

  return (
    <Card className="space-y-3 p-4">
      <h2 className="flex items-center gap-2 font-display text-lg font-semibold"><Sparkles className="h-5 w-5 text-saffron" aria-hidden />AI helper</h2>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" loading={busy} disabled={ingredientNames.length === 0} onClick={generate}>Generate a recipe</Button>
        <Button size="sm" variant="ghost" disabled={busy} onClick={() => file.current?.click()}><Camera className="h-4 w-4" aria-hidden />Detect from photo</Button>
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) detect(f); e.target.value = ""; }} />
      </div>
      {ingredientNames.length === 0 && <p className="text-xs text-muted">Add some ingredients first to generate a recipe.</p>}

      {found.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Possible ingredients. Please confirm:</p>
          <div className="flex flex-wrap gap-2">{found.map((n) => <Chip key={n} selected={picked.includes(n)} onClick={() => setPicked(picked.includes(n) ? picked.filter((x) => x !== n) : [...picked, n])}>{n}</Chip>)}</div>
          <Button size="sm" onClick={() => { let c = 0; picked.forEach((n) => { const m = match(n); if (m) { add(m.id); c++; } }); push(`${c} added${picked.length - c ? `, ${picked.length - c} not in our list` : ""}`, "success"); setFound([]); }}>Add confirmed</Button>
          <p className="text-xs text-muted">Detection can be wrong. A photo can&apos;t tell us about hidden ingredients or allergens.</p>
        </div>
      )}

      {recipe && (
        <div className="space-y-2 rounded-xl border border-line p-3 text-sm">
          <p className="font-display text-lg font-semibold">{recipe.name}</p><p className="text-muted">{recipe.description}</p>
          <p>{recipe.prepMin + recipe.cookMin} min · serves {recipe.servings} · ~₹{recipe.estCostPerServingInr}/serving (AI estimate)</p>
          <p className="font-medium">Ingredients</p><ul className="list-disc pl-5">{recipe.ingredients.map((i, k) => <li key={k}>{i.name}: {i.quantity}</li>)}</ul>
          <p className="font-medium">Method</p><ol className="list-decimal space-y-1 pl-5">{recipe.steps.map((s, k) => <li key={k}>{s}</li>)}</ol>
          {recipe.safetyNotes.map((n, k) => <p key={k} className="text-saffron">⚠ {n}</p>)}
          <p className="text-xs text-muted">AI-generated and not reviewed. Check allergens, cooking times and food safety yourself.</p>
        </div>
      )}
    </Card>
  );
}
