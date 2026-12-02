"use client";
import { useState } from "react";
import { BookmarkX, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { RECIPE_MAP } from "@/data/recipes";
import { useLibrary } from "@/store/library";
import type { Recipe } from "@/types";

const grid = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";
const toRecipes = (ids: string[]) => ids.map((i) => RECIPE_MAP[i]).filter((r): r is Recipe => !!r);

export default function SavedPage() {
  const [tab, setTab] = useState<"saved" | "collections" | "history">("saved");
  const { saved, collections, history, deleteCollection } = useLibrary();
  return (
    <div className="space-y-6">
      <PageHeader title="Saved" subtitle="Favourites, collections and what you've cooked." />
      <div className="flex gap-2" role="tablist">
        {(["saved", "collections", "history"] as const).map((t) => <Chip key={t} selected={tab === t} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</Chip>)}
      </div>
      {tab === "saved" && (saved.length === 0
        ? <EmptyState icon={BookmarkX} title="No saved recipes" body="Tap the heart on any recipe to keep it here." action={<Button href="/discover" size="sm">Browse recipes</Button>} />
        : <div className={grid}>{toRecipes(saved).map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>)}
      {tab === "collections" && (collections.length === 0
        ? <EmptyState icon={BookmarkX} title="No collections yet" body="Open a recipe and use the folder button to create one." />
        : collections.map((c) => (
          <section key={c.id} className="space-y-3">
            <div className="flex items-center justify-between"><h2 className="font-display text-xl font-semibold">{c.name}</h2>
              <Button variant="ghost" size="sm" aria-label={`Delete ${c.name}`} onClick={() => deleteCollection(c.id)}><Trash2 className="h-4 w-4" /></Button></div>
            {c.recipeIds.length === 0 ? <p className="text-sm text-muted">Empty collection.</p> : <div className={grid}>{toRecipes(c.recipeIds).map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>}
          </section>)))}
      {tab === "history" && (history.length === 0
        ? <EmptyState icon={BookmarkX} title="Nothing cooked yet" body="Finish a recipe in Cooking Mode and it will appear here." />
        : <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {history.map((h, i) => RECIPE_MAP[h.recipeId] && (
              <li key={i} className="flex items-center justify-between gap-3 p-3.5">
                <div><p className="font-medium">{RECIPE_MAP[h.recipeId].name}</p><p className="text-xs text-muted">{new Date(h.cookedAt).toLocaleString()}</p></div>
                <Button href={`/recipe/${h.recipeId}`} variant="ghost" size="sm">Cook again</Button>
              </li>))}
          </ul>)}
    </div>
  );
}
