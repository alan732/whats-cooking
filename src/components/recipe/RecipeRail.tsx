import { RecipeCard } from "./RecipeCard";
import type { Recipe } from "@/types";

/** Horizontally scrolling row of recipe cards (Home sections). Renders nothing when empty. */
export function RecipeRail({ title, subtitle, recipes }: { title: string; subtitle?: string; recipes: Recipe[] }) {
  if (recipes.length === 0) return null;
  return (
    <section aria-label={title}>
      <div className="mb-3">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
        {recipes.map((r) => <RecipeCard key={r.id} recipe={r} className="w-60 shrink-0 snap-start sm:w-64" />)}
      </div>
    </section>
  );
}
