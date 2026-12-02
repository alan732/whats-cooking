"use client";
import { useMemo, useState } from "react";
import { Minus, Plus, Search, X } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { INGREDIENTS, INGREDIENT_MAP, POPULAR_INGREDIENT_IDS, UNIT_LABEL, UNIT_STEP, ingredientName } from "@/data/ingredients";
import { useKitchen } from "@/store/kitchen";
import { useProfile } from "@/store/profile";
import { cn } from "@/lib/cn";

function search(query: string, skip: Set<string>) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const score = (n: string) => (n.toLowerCase().startsWith(q) ? 0 : n.toLowerCase().includes(q) ? 1 : 2);
  return INGREDIENTS.filter((i) => !skip.has(i.id))
    .map((i) => ({ i, s: Math.min(score(i.name), score(i.hi ?? ""), score(i.gu ?? "")) }))
    .filter((x) => x.s < 2).sort((a, b) => a.s - b.s).slice(0, 6).map((x) => x.i);
}

export function IngredientPicker({ variant = "full" }: { variant?: "full" | "compact" }) {
  const { selected, add, remove, setQty, clear } = useKitchen();
  const lang = useProfile((s) => s.profile.lang);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const chosen = useMemo(() => new Set(selected.map((s) => s.id)), [selected]);
  const results = useMemo(() => search(q, chosen), [q, chosen]);

  function pick(id: string) { add(id); setQ(""); setActive(0); }
  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && results[active]) { e.preventDefault(); pick(results[active].id); }
    else if (e.key === "Escape") setQ("");
  }

  return (
    <div>
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden />
        <Input className="pl-12" value={q} placeholder="Search ingredients: onion, egg, rice…" aria-label="Search ingredients"
          role="combobox" aria-expanded={results.length > 0} aria-controls="ingredient-results"
          onChange={(e) => { setQ(e.target.value); setActive(0); }} onKeyDown={onKey} />
        {q.trim() && (
          <ul id="ingredient-results" role="listbox"
            className="absolute inset-x-0 top-14 z-20 overflow-hidden rounded-xl border border-line bg-surface shadow-lift">
            {results.map((r, idx) => (
              <li key={r.id} role="option" aria-selected={idx === active}>
                <button type="button" onClick={() => pick(r.id)} onMouseEnter={() => setActive(idx)}
                  className={cn("flex w-full items-center justify-between px-4 py-2.5 text-left", idx === active && "bg-leaf-soft")}>
                  <span>{ingredientName(r, lang)}</span><Plus className="h-4 w-4 text-leaf" aria-hidden />
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="px-4 py-3 text-sm text-muted">No match. Try another name, or it may already be added.</li>}
          </ul>
        )}
      </div>

      {!q.trim() && (
        <div className="mt-3 flex flex-wrap gap-2">
          {POPULAR_INGREDIENT_IDS.filter((id) => !chosen.has(id)).slice(0, variant === "compact" ? 6 : 10).map((id) => (
            <Chip key={id} onClick={() => add(id)}><Plus className="h-3.5 w-3.5" aria-hidden />{ingredientName(INGREDIENT_MAP[id], lang)}</Chip>
          ))}
        </div>
      )}

      {selected.length > 0 && (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium">{selected.length} ingredient{selected.length > 1 ? "s" : ""} selected</p>
            <button type="button" onClick={clear} className="text-sm text-muted underline-offset-2 hover:text-ink hover:underline">Clear all</button>
          </div>
          {variant === "compact" ? (
            <div className="flex flex-wrap gap-2">
              {selected.map((s) => (
                <Chip key={s.id} selected onClick={() => remove(s.id)}>{ingredientName(INGREDIENT_MAP[s.id], lang)}<X className="h-3.5 w-3.5" aria-label="Remove" /></Chip>
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
              {selected.map((s) => {
                const info = INGREDIENT_MAP[s.id]; const step = UNIT_STEP[info.unit];
                return (
                  <li key={s.id} className="flex items-center gap-2 px-3 py-2">
                    <span className="min-w-0 flex-1 truncate">{ingredientName(info, lang)}</span>
                    <button type="button" aria-label={`Decrease ${info.name}`} onClick={() => setQty(s.id, s.qty - step)}
                      className="grid h-8 w-8 place-items-center rounded-full border border-line hover:bg-sunken"><Minus className="h-4 w-4" /></button>
                    <span className="w-16 text-center text-sm tabular-nums">{s.qty} {UNIT_LABEL[info.unit]}</span>
                    <button type="button" aria-label={`Increase ${info.name}`} onClick={() => setQty(s.id, s.qty + step)}
                      className="grid h-8 w-8 place-items-center rounded-full border border-line hover:bg-sunken"><Plus className="h-4 w-4" /></button>
                    <button type="button" aria-label={`Remove ${info.name}`} onClick={() => remove(s.id)}
                      className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-sunken hover:text-danger"><X className="h-4 w-4" /></button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
