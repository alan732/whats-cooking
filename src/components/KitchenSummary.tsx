"use client";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ALLERGEN_OPTIONS, DIET_OPTIONS, EQUIPMENT_OPTIONS, LIVING_OPTIONS, TIME_OPTIONS, labelOf } from "@/data/options";
import { formatBudget, kitchenMode } from "@/lib/kitchen";
import { useProfile } from "@/store/profile";

export function KitchenSummary() {
  const p = useProfile((s) => s.profile);
  const mode = kitchenMode(p.equipment);
  const allergies = [...p.allergies.map((a) => labelOf(ALLERGEN_OPTIONS, a)), ...p.customAllergies];
  return (
    <Card className="p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <span className={mode === "hostel" ? "text-saffron" : "text-leaf"}>
            <span className="text-xs font-semibold uppercase tracking-wider">{mode === "hostel" ? "Hostel mode" : "Regular mode"}</span>
          </span>
          <h2 className="font-display text-xl font-semibold">Your kitchen</h2>
        </div>
        <Button href="/onboarding" variant="ghost" size="sm"><Pencil className="h-4 w-4" aria-hidden />Edit</Button>
      </div>
      <p className="mb-3 text-sm text-muted">
        {labelOf(LIVING_OPTIONS, p.living)} · {labelOf(DIET_OPTIONS, p.diet)} · {formatBudget(p.budgetPerMeal)} · {labelOf(TIME_OPTIONS, p.timePref)}
      </p>
      <div className="flex flex-wrap gap-2">
        {p.equipment.map((e) => <Chip key={e}>{labelOf(EQUIPMENT_OPTIONS, e)}</Chip>)}
      </div>
      {allergies.length > 0 && (
        <p className="mt-3 text-sm"><span className="font-medium">Avoiding:</span> <span className="text-muted">{allergies.join(", ")}</span></p>
      )}
      {mode === "hostel" && (
        <p className="mt-3 rounded-xl bg-saffron-soft p-3 text-sm">
          Hostel mode: we only suggest no-cook, kettle, microwave and rice-cooker meals.
        </p>
      )}
    </Card>
  );
}
