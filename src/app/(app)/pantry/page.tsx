"use client";
import { useMemo, useState } from "react";
import { Carrot, Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { INGREDIENTS, INGREDIENT_MAP, UNIT_LABEL, UNIT_STEP, ingredientName } from "@/data/ingredients";
import { isoDate } from "@/lib/plan";
import { usePantry } from "@/store/pantry";
import { useProfile } from "@/store/profile";
import { useToast } from "@/store/toast";
import { cn } from "@/lib/cn";

export default function PantryPage() {
  const { items, add, setQty, setExpiry, remove } = usePantry();
  const lang = useProfile((s) => s.profile.lang);
  const push = useToast((s) => s.push);
  const [name, setName] = useState(""); const [qty, setQ] = useState(""); const [exp, setExp] = useState(""); const [err, setErr] = useState("");
  const today = isoDate(new Date());
  const sorted = useMemo(() => [...items].sort((a, b) => (a.expiry ?? "9999").localeCompare(b.expiry ?? "9999")), [items]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim().toLowerCase();
    const info = INGREDIENTS.find((i) => [i.name, i.hi, i.gu, ingredientName(i, lang)].some((x) => x?.toLowerCase() === n));
    if (!info) return setErr("Choose an ingredient from the suggestions.");
    const q = qty.trim() === "" ? info.defaultQty : Number(qty);
    if (!Number.isFinite(q) || q <= 0 || q > 100000) return setErr("Enter a quantity greater than 0.");
    add(info.id, q, exp || undefined);
    setName(""); setQ(""); setExp(""); setErr(""); push(`${info.name} added`, "success");
  }

  return (
    <div className="space-y-6">
      <PageHeader title="My Pantry" subtitle="What you have, what's running low, what's about to expire." />
      <form onSubmit={submit} className="space-y-3 rounded-card border border-line bg-surface p-4 shadow-card">
        <Input list="pantry-list" value={name} placeholder="Ingredient (e.g. rice)" aria-label="Ingredient" onChange={(e) => { setName(e.target.value); setErr(""); }} />
        <datalist id="pantry-list">{INGREDIENTS.map((i) => <option key={i.id} value={ingredientName(i, lang)} />)}</datalist>
        <div className="flex gap-2">
          <Input inputMode="decimal" value={qty} placeholder="Quantity (optional)" aria-label="Quantity" onChange={(e) => setQ(e.target.value.replace(/[^\d.]/g, ""))} />
          <Input type="date" value={exp} min={today} aria-label="Expiry date" onChange={(e) => setExp(e.target.value)} />
        </div>
        {err && <p className="text-sm text-danger">{err}</p>}
        <Button type="submit"><Plus className="h-4 w-4" aria-hidden />Add to pantry</Button>
      </form>

      {sorted.length === 0 ? (
        <EmptyState icon={Carrot} title="Your pantry is empty" body="Add what you have. Fresh, in-date items also count in Discover." />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface shadow-card">
          {sorted.map((it) => {
            const info = INGREDIENT_MAP[it.ingredientId];
            const days = it.expiry ? Math.ceil((new Date(it.expiry).getTime() - new Date(today).getTime()) / 864e5) : null;
            const expired = days !== null && days < 0; const soon = days !== null && days >= 0 && days <= 3; const low = it.qty <= it.lowAt;
            return (
              <li key={it.id} className="space-y-2 p-3.5">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 font-medium">{ingredientName(info, lang)}</span>
                  {expired && <span className="rounded-chip bg-danger px-2 py-0.5 text-xs text-white">Expired</span>}
                  {soon && <span className="rounded-chip bg-saffron-soft px-2 py-0.5 text-xs">Expires {days === 0 ? "today" : `in ${days}d`}</span>}
                  {low && <span className="rounded-chip bg-sunken px-2 py-0.5 text-xs text-muted">{it.qty === 0 ? "Out" : "Low"}</span>}
                  <button aria-label={`Remove ${info.name}`} onClick={() => remove(it.id)} className="grid h-8 w-8 place-items-center rounded-full text-muted hover:bg-sunken hover:text-danger"><Trash2 className="h-4 w-4" /></button>
                </div>
                <div className="flex items-center gap-2">
                  <button aria-label="Decrease" onClick={() => setQty(it.id, it.qty - UNIT_STEP[info.unit])} className="grid h-8 w-8 place-items-center rounded-full border border-line"><Minus className="h-4 w-4" /></button>
                  <span className={cn("w-20 text-center text-sm tabular-nums", expired && "line-through")}>{it.qty} {UNIT_LABEL[info.unit]}</span>
                  <button aria-label="Increase" onClick={() => setQty(it.id, it.qty + UNIT_STEP[info.unit])} className="grid h-8 w-8 place-items-center rounded-full border border-line"><Plus className="h-4 w-4" /></button>
                  <Input type="date" className="ml-auto h-8 w-40 text-sm" value={it.expiry ?? ""} aria-label="Expiry date" onChange={(e) => setExpiry(it.id, e.target.value)} />
                </div>
                {expired && <p className="text-xs text-danger">Expired items are ignored in recipe matching. Discard if unsure.</p>}
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-xs text-muted">Expiry dates are your own entries; always check smell, look and packaging too.</p>
    </div>
  );
}
