"use client";
import { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { Sheet } from "@/components/ui/Sheet";
import { Label, Section, TagInput } from "@/components/settings/bits";
import { AccountCard } from "@/components/settings/AccountCard";
import { ALLERGEN_OPTIONS, BUDGET_PRESETS, CUISINE_OPTIONS, DIET_OPTIONS, EQUIPMENT_OPTIONS, LIVING_OPTIONS } from "@/data/options";
import { customBudgetSchema, nameSchema } from "@/lib/validation";
import { formatBudget } from "@/lib/kitchen";
import { useProfile } from "@/store/profile";
import { useToast } from "@/store/toast";
import type { Equipment, Lang, Theme } from "@/types";

const toggle = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
const FAQ = [
  ["Why don't I see some recipes?", "Recipes needing equipment, ingredients or allergens that conflict with your settings are hidden on purpose. Discover shows how many were hidden."],
  ["Are the prices accurate?", "No. They are rough estimates per serving in ₹ and will differ by city and shop."],
  ["Can I trust allergen information?", "Please always read labels. We only use what you tell us and what's in our recipe data, and photos can never confirm allergen safety."],
  ["Does it work offline?", "The recipes, pantry and planner work without internet. AI and account features need a connection and server keys."],
];

export default function SettingsPage() {
  const { profile: p, update, reset } = useProfile();
  const push = useToast((s) => s.push);
  const [name, setName] = useState(p.name);
  const [budget, setBudget] = useState("");
  const [del, setDel] = useState(false);
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
  const [fb, setFb] = useState("");

  function equip(id: Equipment) {
    update({ equipment: id === "none" ? (p.equipment.includes("none") ? [] : ["none"]) : toggle(p.equipment.filter((e) => e !== "none"), id) });
  }
  function saveName() {
    const r = nameSchema.safeParse(name);
    if (!r.success) return push(r.error.issues[0].message, "error");
    update({ name: r.data }); push("Name saved", "success");
  }
  function saveBudget() {
    const r = customBudgetSchema.safeParse(budget);
    if (!r.success) return push(r.error.issues[0].message, "error");
    update({ budgetPerMeal: r.data }); setBudget(""); push("Budget saved", "success");
  }
  function exportData() {
    const out: Record<string, unknown> = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith("wc-")) out[k] = JSON.parse(localStorage.getItem(k) ?? "null"); }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }));
    a.download = "whats-cooking-data.json"; a.click(); URL.revokeObjectURL(a.href);
  }
  function wipe() {
    Object.keys(localStorage).filter((k) => k.startsWith("wc-")).forEach((k) => localStorage.removeItem(k));
    reset(); window.location.href = "/";
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Everything about you, in one place." />

      <Section title="Account">
        <div><Label>Name</Label><div className="flex gap-2"><Input value={name} maxLength={30} onChange={(e) => setName(e.target.value)} aria-label="Name" /><Button onClick={saveName} disabled={name.trim() === p.name}>Save</Button></div></div>
        <AccountCard />
      </Section>

      <Section title="Kitchen">
        <div><Label>Where you live</Label><div className="flex flex-wrap gap-2">{LIVING_OPTIONS.map((o) => <Chip key={o.id} selected={p.living === o.id} onClick={() => update({ living: o.id })}>{o.label}</Chip>)}</div></div>
        <div><Label>Equipment</Label><div className="flex flex-wrap gap-2">{EQUIPMENT_OPTIONS.map((o) => <Chip key={o.id} selected={p.equipment.includes(o.id)} onClick={() => equip(o.id)}>{o.label}</Chip>)}</div>
          <p className="mt-2 text-xs text-muted">Without a gas stove or induction, only no-cook, kettle, microwave and rice-cooker recipes are shown.</p></div>
      </Section>

      <Section title="Food">
        <div><Label>Diet</Label><div className="flex flex-wrap gap-2">{DIET_OPTIONS.map((o) => <Chip key={o.id} selected={p.diet === o.id} onClick={() => update({ diet: o.id })}>{o.label}</Chip>)}</div></div>
        <div><Label>Allergies</Label><div className="flex flex-wrap gap-2">{ALLERGEN_OPTIONS.map((o) => <Chip key={o.id} selected={p.allergies.includes(o.id)} onClick={() => update({ allergies: toggle(p.allergies, o.id) })}>{o.label}</Chip>)}</div>
          <div className="mt-3"><TagInput values={p.customAllergies} onChange={(v) => update({ customAllergies: v })} placeholder="Other allergy" /></div></div>
        <div><Label>Disliked ingredients</Label><TagInput values={p.dislikes} onChange={(v) => update({ dislikes: v })} placeholder="e.g. mushroom" /></div>
        <div><Label>Cuisines</Label><div className="flex flex-wrap gap-2">{CUISINE_OPTIONS.map((o) => <Chip key={o.id} selected={p.cuisines.includes(o.id)} onClick={() => update({ cuisines: toggle(p.cuisines, o.id) })}>{o.label}</Chip>)}</div></div>
      </Section>

      <Section title="Budget">
        <div><Label>Default budget per meal: {formatBudget(p.budgetPerMeal)}</Label>
          <div className="flex flex-wrap gap-2">{BUDGET_PRESETS.map((b) => <Chip key={b.value} tone="saffron" selected={p.budgetPerMeal === b.value} onClick={() => update({ budgetPerMeal: b.value })}>{b.label}</Chip>)}</div>
          <div className="mt-3 flex gap-2"><Input inputMode="numeric" value={budget} placeholder="Custom ₹ (10-999)" aria-label="Custom budget" onChange={(e) => setBudget(e.target.value.replace(/\D/g, "").slice(0, 3))} /><Button variant="ghost" onClick={saveBudget} disabled={!budget}>Set</Button></div></div>
        <p className="text-sm text-muted">Currency: INR (₹). Other currencies aren&apos;t supported yet.</p>
      </Section>

      <Section title="Appearance & language">
        <div><Label>Theme</Label><div className="flex gap-2">{(["light", "dark", "system"] as Theme[]).map((t) => <Chip key={t} selected={p.theme === t} onClick={() => update({ theme: t })}>{t[0].toUpperCase() + t.slice(1)}</Chip>)}</div></div>
        <div><Label>Language</Label><div className="flex gap-2">{([["en", "English"], ["hi", "हिन्दी"], ["gu", "ગુજરાતી"]] as [Lang, string][]).map(([id, l]) => <Chip key={id} selected={p.lang === id} onClick={() => update({ lang: id })}>{l}</Chip>)}</div>
          <p className="mt-2 text-xs text-muted">Currently translates ingredient names only. Full interface translation is not included yet.</p></div>
      </Section>

      <Section title="Notifications">
        {([["meal", "Meal reminders"], ["expiry", "Expiry reminders"], ["weekly", "Weekly planning reminders"]] as const).map(([k, l]) => (
          <label key={k} className="flex items-center justify-between gap-3"><span>{l}</span>
            <input type="checkbox" checked={p.notifications[k]} onChange={(e) => update({ notifications: { ...p.notifications, [k]: e.target.checked } })} className="h-5 w-5 accent-[rgb(var(--leaf))]" /></label>))}
        <p className="text-xs text-muted">These are saved as preferences. Delivering reminders needs a push-notification service, which isn&apos;t set up in this version.</p>
      </Section>

      <Section title="Privacy">
        <div className="flex flex-wrap gap-2"><Button variant="ghost" onClick={exportData}>Export my data</Button><Button variant="danger" onClick={() => setDel(true)}>Delete all local data</Button><Button href="/privacy" variant="ghost">Privacy policy</Button></div>
      </Section>

      <Section title="Support">
        <div className="space-y-2">{FAQ.map(([q, a]) => <details key={q} className="rounded-xl border border-line p-3"><summary className="cursor-pointer font-medium">{q}</summary><p className="mt-2 text-sm text-muted">{a}</p></details>)}</div>
        {email ? (
          <div className="space-y-2"><Label>Feedback or support</Label><textarea value={fb} onChange={(e) => setFb(e.target.value.slice(0, 1000))} rows={3} aria-label="Feedback" className="w-full rounded-xl border border-line bg-surface p-3" />
            <Button disabled={fb.trim().length < 5} href={`mailto:${email}?subject=${encodeURIComponent("What's Cooking? feedback")}&body=${encodeURIComponent(fb)}`}>Send by email</Button></div>
        ) : <p className="text-sm text-muted">Feedback and contact are enabled when <code>NEXT_PUBLIC_SUPPORT_EMAIL</code> is set.</p>}
        <p className="text-sm text-muted">What&apos;s Cooking? v0.1: Good food. Small budget. Any kitchen.</p>
      </Section>

      <Sheet open={del} onClose={() => setDel(false)} title="Delete all local data?">
        <p className="mb-4 text-sm text-muted">This removes your profile, pantry, plans and saved recipes from this device. Cloud data (if you use an account) is separate. This can&apos;t be undone.</p>
        <div className="flex gap-2"><Button variant="ghost" onClick={() => setDel(false)}>Cancel</Button><Button variant="danger" onClick={wipe}>Delete everything</Button></div>
      </Sheet>
    </div>
  );
}
