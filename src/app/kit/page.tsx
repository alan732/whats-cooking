"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Sheet } from "@/components/ui/Sheet";
import { Skeleton } from "@/components/ui/Skeleton";
import { ToastViewport } from "@/components/ui/ToastViewport";
import { useToast } from "@/store/toast";

export default function KitPage() {
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(true);
  const push = useToast((s) => s.push);
  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <h1 className="font-display text-3xl font-semibold">Component kit</h1>
      <Card className="space-y-4 p-5">
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => push("Saved!", "success")}>Primary</Button>
          <Button variant="secondary" onClick={() => push("Heads up")}>Secondary</Button>
          <Button variant="ghost" onClick={() => setOpen(true)}>Open sheet</Button>
          <Button variant="danger" onClick={() => push("Something failed", "error")}>Danger</Button>
          <Button href="/">Go home</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip selected={on} onClick={() => setOn(!on)}>Toggle me</Chip>
          <Chip tone="saffron" selected>Under ₹50</Chip>
          <Chip>Static label</Chip>
        </div>
        <Skeleton className="h-16 w-full" />
      </Card>
      <Sheet open={open} onClose={() => setOpen(false)} title="Sheet">
        <p className="text-muted">Esc, the backdrop or the close button dismisses this.</p>
      </Sheet>
      <ToastViewport />
    </main>
  );
}
