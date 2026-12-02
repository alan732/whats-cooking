"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChefHat } from "lucide-react";
import { NAV_ITEMS } from "./nav";
import { isActive } from "./BottomNav";
import { cn } from "@/lib/cn";

export function Sidebar() {
  const path = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-surface px-4 py-6 md:flex">
      <Link href="/" className="mb-8 flex items-center gap-2.5 px-2">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-leaf text-white"><ChefHat className="h-6 w-6" /></span>
        <span className="font-display text-xl font-semibold leading-tight">What&apos;s Cooking?</span>
      </Link>
      <nav aria-label="Primary" className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(path, href);
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition",
                active ? "bg-leaf-soft text-leaf" : "text-muted hover:bg-sunken hover:text-ink")}>
              <Icon className="h-5 w-5" aria-hidden />{label}
            </Link>
          );
        })}
      </nav>
      <p className="mt-auto px-2 text-xs text-muted">Good food. Small budget. Any kitchen.</p>
    </aside>
  );
}
