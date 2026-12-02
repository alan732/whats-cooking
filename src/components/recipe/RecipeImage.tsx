"use client";
import { useState } from "react";
import { ChefHat } from "lucide-react";
import { cn } from "@/lib/cn";

const TINTS = ["bg-leaf-soft text-leaf", "bg-saffron-soft text-saffron", "bg-sunken text-muted"];

/** Shows /public/recipes/<id>.jpg when present; otherwise a tinted placeholder (no broken images). */
export function RecipeImage({ id, src, className }: { id: string; src: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const tint = TINTS[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length];
  if (failed) {
    return <div className={cn("grid place-items-center", tint, className)} aria-hidden><ChefHat className="h-10 w-10 opacity-60" /></div>;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} className={cn("object-cover", className)} />;
}
