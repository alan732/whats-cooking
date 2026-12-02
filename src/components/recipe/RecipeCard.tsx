"use client";
import Link from "next/link";
import { Clock, Heart, Wallet } from "lucide-react";
import { INGREDIENT_MAP } from "@/data/ingredients";
import { costPerServing, totalMinutes } from "@/lib/matching";
import { useLibrary } from "@/store/library";
import { useProfile } from "@/store/profile";
import { useToast } from "@/store/toast";
import { cn } from "@/lib/cn";
import type { Recipe, RecipeMatch } from "@/types";
import { DIFFICULTY_LABEL, equipmentLabel, formatCost } from "./format";
import { RecipeImage } from "./RecipeImage";

interface Props { recipe: Recipe; match?: RecipeMatch; showMatch?: boolean; className?: string }

export function RecipeCard({ recipe, match, showMatch, className }: Props) {
  const equipment = useProfile((s) => s.profile.equipment);
  const saved = useLibrary((s) => s.saved.includes(recipe.id));
  const toggleSaved = useLibrary((s) => s.toggleSaved);
  const push = useToast((s) => s.push);
  const cost = match?.costPerServing ?? costPerServing(recipe);
  const names = (match?.missing ?? []).map((id) => INGREDIENT_MAP[id]?.name ?? id);

  return (
    <div className={cn("group relative overflow-hidden rounded-card border border-line bg-surface shadow-card transition hover:shadow-lift", className)}>
      <Link href={`/recipe/${recipe.id}`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-leaf">
        <RecipeImage id={recipe.id} src={recipe.image} className="aspect-[4/3] w-full" />
        <div className="space-y-2 p-3.5">
          <h3 className="font-display text-lg font-semibold leading-snug">{recipe.name}</h3>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden />{totalMinutes(recipe)} min</span>
            <span>{DIFFICULTY_LABEL[recipe.difficulty]}</span>
            <span className="inline-flex items-center gap-1"><Wallet className="h-3.5 w-3.5" aria-hidden />{formatCost(cost)}/serving</span>
          </p>
          <p className="text-xs text-muted">{equipmentLabel(recipe, equipment)}</p>
          {showMatch && match && (
            <p className={cn("rounded-lg px-2.5 py-1.5 text-xs font-medium",
              match.missing.length === 0 ? "bg-leaf-soft text-leaf" : "bg-saffron-soft text-ink")}>
              {match.missing.length === 0
                ? `You have everything (${match.have.length} items)`
                : `Missing: ${names.slice(0, 3).join(", ")}${names.length > 3 ? ` +${names.length - 3}` : ""}`}
            </p>
          )}
        </div>
      </Link>
      <button type="button" aria-pressed={saved} aria-label={saved ? "Remove from saved" : "Save recipe"}
        onClick={() => { toggleSaved(recipe.id); push(saved ? "Removed from saved" : "Saved", "success"); }}
        className="absolute right-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-full bg-surface/90 shadow-card backdrop-blur transition active:scale-90">
        <Heart className={cn("h-5 w-5", saved ? "fill-danger text-danger" : "text-ink")} />
      </button>
    </div>
  );
}
