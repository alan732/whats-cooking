"use client";
import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <Card className="space-y-4 p-5"><h2 className="font-display text-xl font-semibold">{title}</h2>{children}</Card>;
}
export function Label({ children }: { children: React.ReactNode }) { return <p className="mb-2 text-sm font-medium">{children}</p>; }

export function TagInput({ values, onChange, placeholder, max = 10 }: { values: string[]; onChange: (v: string[]) => void; placeholder: string; max?: number }) {
  const [t, setT] = useState(""); const [err, setErr] = useState("");
  function add(e: React.FormEvent) {
    e.preventDefault();
    const v = t.trim().toLowerCase();
    if (v.length < 2 || v.length > 30) return setErr("Use 2-30 characters");
    if (values.includes(v)) return setErr("Already added");
    if (values.length >= max) return setErr(`Up to ${max} items`);
    onChange([...values, v]); setT(""); setErr("");
  }
  return (
    <div>
      <form onSubmit={add} className="flex gap-2">
        <Input value={t} placeholder={placeholder} aria-label={placeholder} onChange={(e) => { setT(e.target.value); setErr(""); }} />
        <Button type="submit" variant="ghost" aria-label="Add"><Plus className="h-5 w-5" /></Button>
      </form>
      {err && <p className="mt-1 text-sm text-danger">{err}</p>}
      {values.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{values.map((v) => <Chip key={v} selected tone="saffron" onClick={() => onChange(values.filter((x) => x !== v))}>{v}<X className="h-3.5 w-3.5" aria-label="Remove" /></Chip>)}</div>}
    </div>
  );
}
