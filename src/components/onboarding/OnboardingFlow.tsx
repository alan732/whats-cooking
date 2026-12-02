"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChefHat, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { OptionCard } from "./OptionCard";
import {
  ALLERGEN_OPTIONS, BUDGET_MAX_SENTINEL, BUDGET_PRESETS, CUISINE_OPTIONS, DIET_OPTIONS,
  EQUIPMENT_OPTIONS, EXPERIENCE_OPTIONS, LIVING_OPTIONS, TIME_OPTIONS,
} from "@/data/options";
import { customAllergySchema, customBudgetSchema, MAX_CUSTOM_ALLERGIES, nameSchema } from "@/lib/validation";
import { useProfile } from "@/store/profile";
import { useToast } from "@/store/toast";
import { cn } from "@/lib/cn";
import type { Allergen, Cuisine, Diet, Equipment, Experience, Living, TimePref, UserProfile } from "@/types";

interface Draft {
  name: string;
  living: Living | null;
  equipment: Equipment[];
  diet: Diet | null;
  allergies: Allergen[];
  customAllergies: string[];
  cuisines: Cuisine[];
  experience: Experience;
  budgetMode: "preset" | "custom";
  budget: number;
  customBudget: string;
  timePref: TimePref;
}

const STEPS = ["name", "living", "equipment", "diet", "allergies", "cuisines", "experience", "budget", "time"] as const;
type StepKey = (typeof STEPS)[number];

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function initialDraft(p: UserProfile): Draft {
  const preset = BUDGET_PRESETS.some((b) => b.value === p.budgetPerMeal);
  const done = p.onboarded; // first run starts blank so nothing is silently assumed
  return {
    name: p.name,
    living: done ? p.living : null,
    equipment: done ? p.equipment : [],
    diet: done ? p.diet : null,
    allergies: p.allergies,
    customAllergies: p.customAllergies,
    cuisines: p.cuisines,
    experience: p.experience,
    budgetMode: preset ? "preset" : "custom",
    budget: p.budgetPerMeal,
    customBudget: preset ? "" : String(p.budgetPerMeal),
    timePref: p.timePref,
  };
}

const COPY: Record<StepKey, { title: string; sub: string }> = {
  name: { title: "What should we call you?", sub: "Just a first name or nickname is fine." },
  living: { title: "Where do you live?", sub: "This helps us understand your kitchen." },
  equipment: { title: "What equipment do you have?", sub: "Pick everything you can use. We'll never suggest a recipe you can't make." },
  diet: { title: "What's your food preference?", sub: "We'll strictly exclude anything that doesn't fit." },
  allergies: { title: "Any allergies?", sub: "Optional. Select all that apply." },
  cuisines: { title: "Which cuisines do you love?", sub: "Optional. Pick as many as you like." },
  experience: { title: "How's your cooking?", sub: "We'll match recipe difficulty." },
  budget: { title: "Budget per meal?", sub: "Prices in the app are rough estimates in ₹." },
  time: { title: "How much time do you usually have?", sub: "For prep and cooking together." },
};

function budgetValue(d: Draft): number | null {
  if (d.budgetMode === "preset") return d.budget;
  const r = customBudgetSchema.safeParse(d.customBudget);
  return r.success ? r.data : null;
}

function isValid(step: StepKey, d: Draft): boolean {
  switch (step) {
    case "name": return nameSchema.safeParse(d.name).success;
    case "living": return d.living !== null;
    case "equipment": return d.equipment.length > 0;
    case "diet": return d.diet !== null;
    case "budget": return budgetValue(d) !== null;
    default: return true;
  }
}

export function OnboardingFlow() {
  const router = useRouter();
  const profile = useProfile((s) => s.profile);
  const update = useProfile((s) => s.update);
  const push = useToast((s) => s.push);

  const [i, setI] = useState(0);
  const [d, setD] = useState<Draft>(() => initialDraft(profile));
  const [allergyText, setAllergyText] = useState("");
  const [allergyErr, setAllergyErr] = useState("");

  const step = STEPS[i];
  const last = i === STEPS.length - 1;
  const valid = isValid(step, d);
  const set = (patch: Partial<Draft>) => setD((prev) => ({ ...prev, ...patch }));

  function toggleEquipment(id: Equipment) {
    if (id === "none") return set({ equipment: d.equipment.includes("none") ? [] : ["none"] });
    set({ equipment: toggle(d.equipment.filter((e) => e !== "none"), id) });
  }

  function addAllergy() {
    const r = customAllergySchema.safeParse(allergyText);
    if (!r.success) return setAllergyErr(r.error.issues[0].message);
    const v = r.data.toLowerCase();
    if (d.customAllergies.includes(v)) return setAllergyErr("Already added");
    if (d.customAllergies.length >= MAX_CUSTOM_ALLERGIES) return setAllergyErr(`Up to ${MAX_CUSTOM_ALLERGIES} custom items`);
    set({ customAllergies: [...d.customAllergies, v] });
    setAllergyText(""); setAllergyErr("");
  }

  function finish() {
    const name = nameSchema.safeParse(d.name);
    const budget = budgetValue(d);
    if (!name.success || !d.living || !d.diet || budget === null || d.equipment.length === 0) {
      push("Some answers are missing. Please go back and check.", "error");
      return;
    }
    update({
      onboarded: true, name: name.data, living: d.living, equipment: d.equipment, diet: d.diet,
      allergies: d.allergies, customAllergies: d.customAllergies, cuisines: d.cuisines,
      experience: d.experience, budgetPerMeal: budget, timePref: d.timePref,
    });
    push(`You're all set, ${name.data}!`, "success");
    router.replace("/");
  }

  function next() {
    if (!valid) return;
    last ? finish() : setI(i + 1);
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col px-5 pb-6 pt-5">
      <div className="mb-6 flex items-center gap-3">
        {i > 0 ? (
          <button onClick={() => setI(i - 1)} aria-label="Back" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sunken">
            <ArrowLeft className="h-5 w-5" />
          </button>
        ) : profile.onboarded ? (
          <button onClick={() => router.push("/")} className="h-10 rounded-full px-3 text-sm text-muted hover:bg-sunken">Cancel</button>
        ) : (
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-leaf text-white"><ChefHat className="h-6 w-6" /></span>
        )}
        <div className="flex-1">
          <div className="h-1.5 overflow-hidden rounded-full bg-sunken" role="progressbar"
            aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={i + 1}>
            <div className="h-full rounded-full bg-leaf transition-all duration-300" style={{ width: `${((i + 1) / STEPS.length) * 100}%` }} />
          </div>
        </div>
        <span className="text-sm tabular-nums text-muted">{i + 1}/{STEPS.length}</span>
      </div>

      <div key={step} className="step-enter flex-1">
        <h1 className="font-display text-3xl font-semibold leading-tight">{COPY[step].title}</h1>
        <p className="mb-6 mt-1.5 text-muted">{COPY[step].sub}</p>

        {step === "name" && (
          <form onSubmit={(e) => { e.preventDefault(); next(); }}>
            <Input autoFocus value={d.name} maxLength={30} placeholder="e.g. Aarav" aria-label="Your name"
              onChange={(e) => set({ name: e.target.value })} />
          </form>
        )}

        {step === "living" && (
          <div className="grid gap-2.5">
            {LIVING_OPTIONS.map((o) => (
              <OptionCard key={o.id} {...o} selected={d.living === o.id} onClick={() => set({ living: o.id })} />
            ))}
          </div>
        )}

        {step === "equipment" && (
          <>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {EQUIPMENT_OPTIONS.map((o) => (
                <OptionCard key={o.id} {...o} selected={d.equipment.includes(o.id)} onClick={() => toggleEquipment(o.id)} />
              ))}
            </div>
            {d.equipment.length > 0 && !d.equipment.includes("gas") && !d.equipment.includes("induction") && (
              <p className="mt-4 rounded-xl bg-saffron-soft p-3 text-sm">
                No stove? No problem. We&apos;ll only suggest no-cook, kettle, microwave and rice-cooker meals.
              </p>
            )}
          </>
        )}

        {step === "diet" && (
          <div className="grid gap-2.5">
            {DIET_OPTIONS.map((o) => (
              <OptionCard key={o.id} {...o} selected={d.diet === o.id} onClick={() => set({ diet: o.id })} />
            ))}
          </div>
        )}

        {step === "allergies" && (
          <>
            <div className="flex flex-wrap gap-2">
              {ALLERGEN_OPTIONS.map((o) => (
                <Chip key={o.id} selected={d.allergies.includes(o.id)} onClick={() => set({ allergies: toggle(d.allergies, o.id) })}>
                  {o.label}
                </Chip>
              ))}
            </div>
            <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); addAllergy(); }}>
              <Input value={allergyText} placeholder="Something else? e.g. kiwi" aria-label="Add another allergy"
                onChange={(e) => { setAllergyText(e.target.value); setAllergyErr(""); }} />
              <Button type="submit" variant="ghost" aria-label="Add allergy"><Plus className="h-5 w-5" /></Button>
            </form>
            {allergyErr && <p className="mt-1.5 text-sm text-danger">{allergyErr}</p>}
            {d.customAllergies.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {d.customAllergies.map((a) => (
                  <Chip key={a} selected tone="saffron" onClick={() => set({ customAllergies: d.customAllergies.filter((x) => x !== a) })}>
                    {a} <X className="h-3.5 w-3.5" aria-label="Remove" />
                  </Chip>
                ))}
              </div>
            )}
            <p className="mt-6 text-sm text-muted">
              We exclude recipes containing what you list, but ingredients and packaged foods vary. Always check labels.
              Leave blank if you have none.
            </p>
          </>
        )}

        {step === "cuisines" && (
          <div className="flex flex-wrap gap-2">
            {CUISINE_OPTIONS.map((o) => (
              <Chip key={o.id} selected={d.cuisines.includes(o.id)} onClick={() => set({ cuisines: toggle(d.cuisines, o.id) })}>
                {o.label}
              </Chip>
            ))}
          </div>
        )}

        {step === "experience" && (
          <div className="grid gap-2.5">
            {EXPERIENCE_OPTIONS.map((o) => (
              <OptionCard key={o.id} {...o} selected={d.experience === o.id} onClick={() => set({ experience: o.id })} />
            ))}
          </div>
        )}

        {step === "budget" && (
          <>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {BUDGET_PRESETS.map((b) => (
                <OptionCard key={b.value} label={b.label}
                  selected={d.budgetMode === "preset" && d.budget === b.value}
                  onClick={() => set({ budgetMode: "preset", budget: b.value })} />
              ))}
              <OptionCard label="Custom" hint="Set your own limit" selected={d.budgetMode === "custom"}
                onClick={() => set({ budgetMode: "custom" })} />
            </div>
            {d.budgetMode === "custom" && (
              <div className="mt-4">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted">₹</span>
                  <Input inputMode="numeric" className="pl-8" autoFocus value={d.customBudget} placeholder="e.g. 75"
                    aria-label="Custom budget per meal" onChange={(e) => set({ customBudget: e.target.value.replace(/\D/g, "").slice(0, 3) })} />
                </div>
                {d.customBudget && budgetValue(d) === null && (
                  <p className="mt-1.5 text-sm text-danger">
                    {(() => { const r = customBudgetSchema.safeParse(d.customBudget); return r.success ? "" : r.error.issues[0].message; })()}
                  </p>
                )}
              </div>
            )}
            {d.budgetMode === "preset" && d.budget === BUDGET_MAX_SENTINEL && (
              <p className="mt-4 text-sm text-muted">Great, we won&apos;t filter by price. Costs are still shown as estimates.</p>
            )}
          </>
        )}

        {step === "time" && (
          <div className="grid gap-2.5">
            {TIME_OPTIONS.map((o) => (
              <OptionCard key={o.id} {...o} selected={d.timePref === o.id} onClick={() => set({ timePref: o.id })} />
            ))}
          </div>
        )}
      </div>

      <div className={cn("sticky bottom-0 -mx-5 mt-6 border-t border-line bg-bg/95 px-5 pt-3 backdrop-blur")}>
        <Button size="lg" className="w-full" disabled={!valid} onClick={next}>
          {last ? (profile.onboarded ? "Save changes" : "Start cooking") : "Continue"}
        </Button>
        {(step === "allergies" || step === "cuisines") && (
          <button onClick={() => setI(i + 1)} className="mt-2 w-full py-2 text-sm text-muted hover:text-ink">Skip</button>
        )}
      </div>
    </div>
  );
}
