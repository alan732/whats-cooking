"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AlertTriangle, Check, Clock, FolderPlus, Heart, Minus, Play, Plus, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Sheet } from "@/components/ui/Sheet";
import { DIFFICULTY_LABEL, equipmentLabel, formatCost } from "@/components/recipe/format";
import { RecipeImage } from "@/components/recipe/RecipeImage";
import { INGREDIENT_MAP, UNIT_LABEL, ingredientName } from "@/data/ingredients";
import { RECIPE_MAP } from "@/data/recipes";
import { costPerServing } from "@/lib/matching";
import { exclusionsFor, visibleIngredients } from "@/lib/safety";
import { useKitchen } from "@/store/kitchen";
import { useLibrary } from "@/store/library";
import { useProfile } from "@/store/profile";
import { useToast } from "@/store/toast";
import { ChefHat } from "lucide-react";

export default function RecipePage() {
  const { id } = useParams<{ id: string }>();
  const recipe = RECIPE_MAP[id];
  const profile = useProfile((s) => s.profile);
  const selected = useKitchen((s) => s.selected);
  const saved = useLibrary((s) => s.saved.includes(id));
  const toggleSaved = useLibrary((s) => s.toggleSaved);
  const addRecent = useLibrary((s) => s.addRecent);
  const push = useToast((s) => s.push);
  const [serv, setServ] = useState(recipe?.servings ?? 1);
  const [sheet, setSheet] = useState(false);
  const [newName, setNewName] = useState("");
  const collections = useLibrary((s) => s.collections);
  const toggleIn = useLibrary((s) => s.toggleInCollection);
  const createCol = useLibrary((s) => s.createCollection);

  useEffect(() => { if (recipe) addRecent(recipe.id); }, [recipe, addRecent]);

  if (!recipe) {
    return <EmptyState icon={ChefHat} title="Recipe not found" body="It may have been removed." action={<Button href="/discover" size="sm">Browse recipes</Button>} />;
  }

  const conflicts = exclusionsFor(recipe, profile);
  const have = new Map(selected.map((s) => [s.id, s.qty]));
  const lines = visibleIngredients(recipe, profile);
  const f = serv / recipe.servings;

  return (
    <article className="mx-auto max-w-2xl space-y-6">
      <RecipeImage id={recipe.id} src={recipe.image} className="aspect-[16/10] w-full rounded-card" />
      <header>
        <div className="flex items-start justify-between gap-3">
          <h1 className="font-display text-3xl font-semibold leading-tight">{recipe.name}</h1>
          <Button variant="ghost" size="sm" aria-label={saved ? "Remove from saved" : "Save recipe"}
            onClick={() => { toggleSaved(id); push(saved ? "Removed from saved" : "Saved", "success"); }}>
            <Heart className={saved ? "h-4 w-4 fill-danger text-danger" : "h-4 w-4"} aria-hidden />{saved ? "Saved" : "Save"}
          </Button>
        </div>
        <p className="mt-1 text-muted">{recipe.description}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <Chip><Clock className="h-3.5 w-3.5" aria-hidden />Prep {recipe.prepMin} · Cook {recipe.cookMin} min</Chip>
          <Chip>{DIFFICULTY_LABEL[recipe.difficulty]}</Chip>
          <Chip><Users className="h-3.5 w-3.5" aria-hidden />Serves {recipe.servings}</Chip>
          <Chip tone="saffron"><Wallet className="h-3.5 w-3.5" aria-hidden />{formatCost(costPerServing(recipe))}/serving (estimate)</Chip>
        </div>
        <p className="mt-2 text-sm text-muted">Equipment: {equipmentLabel(recipe, profile.equipment)}</p>
        <div className="mt-4 flex gap-2">
          <Button href={`/cook/${recipe.id}`} size="lg" className="flex-1"><Play className="h-5 w-5" aria-hidden />Start cooking</Button>
          <Button variant="ghost" size="lg" aria-label="Add to collection" onClick={() => setSheet(true)}><FolderPlus className="h-5 w-5" /></Button>
        </div>
      </header>

      {conflicts.length > 0 && (
        <p className="flex gap-2 rounded-xl bg-saffron-soft p-3 text-sm"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          This recipe conflicts with your settings ({conflicts.join(", ")}). Please check before cooking.</p>
      )}

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Ingredients</h2>
          <div className="flex items-center gap-2" role="group" aria-label="Servings">
            <button aria-label="Fewer servings" disabled={serv <= 1} onClick={() => setServ(serv - 1)} className="grid h-8 w-8 place-items-center rounded-full border border-line disabled:opacity-40"><Minus className="h-4 w-4" /></button>
            <span className="w-20 text-center text-sm">{serv} serving{serv > 1 ? "s" : ""}</span>
            <button aria-label="More servings" disabled={serv >= 12} onClick={() => setServ(serv + 1)} className="grid h-8 w-8 place-items-center rounded-full border border-line disabled:opacity-40"><Plus className="h-4 w-4" /></button>
          </div>
        </div>
        <ul className="space-y-2">
          {lines.map((l) => {
            const info = INGREDIENT_MAP[l.ingredientId];
            const owned = (have.get(l.ingredientId) ?? 0) >= l.qty * f;
            return (
              <li key={l.ingredientId} className="flex items-center gap-2">
                {selected.length > 0 && !l.pantryStaple && !l.optional
                  ? <span className={owned ? "text-leaf" : "text-saffron"} title={owned ? "You have it" : "Missing"}>{owned ? <Check className="h-4 w-4" aria-label="You have it" /> : <span aria-label="Missing">•</span>}</span>
                  : <span className="w-4" />}
                <span className="flex-1">{ingredientName(info, profile.lang)}{l.optional && <span className="text-muted"> (optional)</span>}</span>
                <span className="text-sm tabular-nums text-muted">{+(l.qty * f).toFixed(1)} {UNIT_LABEL[l.unit]}</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-muted">Salt, oil and basic spices are assumed on hand. Check packaged-food labels for allergens.</p>
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 font-display text-xl font-semibold">Method</h2>
        <ol className="space-y-4">
          {recipe.steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-leaf-soft text-sm font-semibold text-leaf">{i + 1}</span>
              <div className="flex-1">
                <p>{s.text}</p>
                {s.timerSeconds && <p className="mt-1 text-sm text-muted">About {Math.round(s.timerSeconds / 60) || 1} min</p>}
                {s.warning && <p className="mt-1 flex gap-1.5 text-sm text-saffron"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />{s.warning}</p>}
              </div>
            </li>
          ))}
        </ol>
      </Card>

      {(recipe.safetyNote || recipe.storageNote) && (
        <Card className="space-y-2 p-5 text-sm">
          {recipe.safetyNote && <p><span className="font-medium">Safety: </span>{recipe.safetyNote}</p>}
          {recipe.storageNote && <p><span className="font-medium">Storage: </span>{recipe.storageNote}</p>}
        </Card>
      )}
      {recipe.substitutions.length > 0 && (
        <Card className="p-5">
          <h2 className="mb-3 font-display text-xl font-semibold">Missing something?</h2>
          <ul className="space-y-2 text-sm">
            {recipe.substitutions.map((sub) => (
              <li key={sub.ingredientId}><span className="font-medium">{INGREDIENT_MAP[sub.ingredientId]?.name}</span>
                <span className="text-muted">: try {sub.alternatives.map((a) => a.label).join(" or ")}</span></li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">Substitutes can change taste, texture or allergens. Check them against your allergies.</p>
        </Card>
      )}
      <Sheet open={sheet} onClose={() => setSheet(false)} title="Add to collection">
        <ul className="mb-4 space-y-2">
          {collections.length === 0 && <li className="text-sm text-muted">No collections yet. Create one below.</li>}
          {collections.map((c) => (
            <li key={c.id}><Chip selected={c.recipeIds.includes(id)} onClick={() => toggleIn(c.id, id)}>{c.name}</Chip></li>
          ))}
        </ul>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (newName.trim().length < 2) return; toggleIn(createCol(newName), id); setNewName(""); push("Collection created", "success"); }}>
          <Input value={newName} maxLength={40} placeholder="New collection name" aria-label="New collection name" onChange={(e) => setNewName(e.target.value)} />
          <Button type="submit" variant="ghost">Create</Button>
        </form>
      </Sheet>
    </article>
  );
}
