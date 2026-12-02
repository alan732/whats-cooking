"use client";
import { useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { PageHeader } from "@/components/ui/PageHeader";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { useSafeRecipes } from "@/hooks/useSafeRecipes";

const KINDS = [{ id: "cookedRice", label: "Cooked rice" }, { id: "roti", label: "Roti" }, { id: "bread", label: "Bread" }];
const STORAGE = [
  { id: "ok", label: "Fridge within 2 h, under 1 day", safe: true },
  { id: "warm", label: "Left out for more than 2 h", safe: false },
  { id: "old", label: "More than 2 days old", safe: false },
  { id: "unsure", label: "Smells off, slimy or mouldy", safe: false },
];

export default function LeftoversPage() {
  const { safe } = useSafeRecipes();
  const [kinds, setKinds] = useState<string[]>([]);
  const [storage, setStorage] = useState<string | null>(null);
  const verdict = STORAGE.find((s) => s.id === storage);
  const results = safe.filter((r) => r.leftoverOf?.some((k) => kinds.includes(k)));

  return (
    <div className="space-y-6">
      <PageHeader title="Leftover Rescue" subtitle="Turn yesterday's food into today's meal, safely." />
      <Card className="space-y-3 p-5">
        <h2 className="font-display text-lg font-semibold">1. How was it stored?</h2>
        <div className="flex flex-wrap gap-2">{STORAGE.map((s) => <Chip key={s.id} selected={storage === s.id} onClick={() => setStorage(s.id)}>{s.label}</Chip>)}</div>
        {verdict && (verdict.safe
          ? <p className="flex gap-2 rounded-xl bg-leaf-soft p-3 text-sm"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf" aria-hidden />Looks usable. Reheat until steaming hot throughout, only once. When in doubt, throw it out.</p>
          : <p className="flex gap-2 rounded-xl bg-saffron-soft p-3 text-sm"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />Please don&apos;t eat it. Cooked rice and other leftovers can carry bacteria that reheating doesn&apos;t remove.</p>)}
      </Card>
      {verdict?.safe && (
        <>
          <Card className="space-y-3 p-5">
            <h2 className="font-display text-lg font-semibold">2. What do you have?</h2>
            <div className="flex flex-wrap gap-2">{KINDS.map((k) => <Chip key={k.id} selected={kinds.includes(k.id)} onClick={() => setKinds(kinds.includes(k.id) ? kinds.filter((x) => x !== k.id) : [...kinds, k.id])}>{k.label}</Chip>)}</div>
            <p className="text-xs text-muted">Other leftovers (dal, vegetables)? Add them as ingredients in Discover.</p>
          </Card>
          {kinds.length > 0 && (results.length === 0
            ? <p className="text-sm text-muted">No leftover recipes fit your kitchen and diet settings.</p>
            : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{results.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>)}
        </>
      )}
    </div>
  );
}
