import { cn } from "@/lib/cn";

interface Props {
  selected?: boolean;
  onClick?: () => void;
  tone?: "leaf" | "saffron";
  children: React.ReactNode;
  className?: string;
}

/** Toggle chip. With onClick it is a button (aria-pressed); without it, a static label. */
export function Chip({ selected, onClick, tone = "leaf", children, className }: Props) {
  const on = tone === "leaf" ? "bg-leaf text-white border-leaf" : "bg-saffron text-white border-saffron";
  const cls = cn(
    "inline-flex min-h-[36px] items-center gap-1.5 rounded-chip border px-3.5 text-sm transition",
    selected ? on : "border-line bg-surface text-ink hover:bg-sunken",
    className
  );
  if (!onClick) return <span className={cls}>{children}</span>;
  return (
    <button type="button" aria-pressed={!!selected} onClick={onClick}
      className={cn(cls, "focus-visible:outline focus-visible:outline-2 focus-visible:outline-leaf")}>
      {children}
    </button>
  );
}
