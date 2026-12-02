import { Check, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

interface Props {
  label: string;
  hint?: string;
  icon?: LucideIcon;
  selected: boolean;
  onClick: () => void;
}

export function OptionCard({ label, hint, icon: Icon, selected, onClick }: Props) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition active:scale-[0.99]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-leaf",
        selected ? "border-leaf bg-leaf-soft" : "border-line bg-surface hover:bg-sunken"
      )}>
      {Icon && (
        <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl",
          selected ? "bg-leaf text-white" : "bg-sunken text-muted")}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
      <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border",
        selected ? "border-leaf bg-leaf text-white" : "border-line")}>
        {selected && <Check className="h-4 w-4" aria-hidden />}
      </span>
    </button>
  );
}
