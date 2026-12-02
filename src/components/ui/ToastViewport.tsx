"use client";
import { useToast } from "@/store/toast";
import { cn } from "@/lib/cn";

export function ToastViewport() {
  const items = useToast((s) => s.items);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6">
      {items.map((t) => (
        <div key={t.id} className={cn(
          "pointer-events-auto rounded-xl px-4 py-2.5 text-sm text-white shadow-lift",
          t.tone === "error" ? "bg-danger" : t.tone === "success" ? "bg-leaf" : "bg-ink text-bg"
        )}>{t.message}</div>
      ))}
    </div>
  );
}
