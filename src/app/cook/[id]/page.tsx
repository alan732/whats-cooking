"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowRight, ListChecks, Pause, PartyPopper, Play, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { ToastViewport } from "@/components/ui/ToastViewport";
import { INGREDIENT_MAP, UNIT_LABEL, ingredientName } from "@/data/ingredients";
import { RECIPE_MAP } from "@/data/recipes";
import { visibleIngredients } from "@/lib/safety";
import { useLibrary } from "@/store/library";
import { useProfile } from "@/store/profile";
import { useToast } from "@/store/toast";

function beep() {
  try {
    const ctx = new AudioContext(); const o = ctx.createOscillator(); o.frequency.value = 880; o.connect(ctx.destination);
    o.start(); setTimeout(() => { o.stop(); ctx.close(); }, 700);
    navigator.vibrate?.([200, 100, 200]);
  } catch { /* sound unavailable */ }
}
const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

export default function CookPage() {
  const { id } = useParams<{ id: string }>();
  const recipe = RECIPE_MAP[id];
  const profile = useProfile((s) => s.profile);
  const addHistory = useLibrary((s) => s.addHistory);
  const push = useToast((s) => s.push);
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [showIng, setShowIng] = useState(false);
  const step = recipe?.steps[i];

  useEffect(() => { setLeft(step?.timerSeconds ?? 0); setRunning(false); }, [i, step]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (running && left <= 0) { setRunning(false); setLeft(0); beep(); push("Timer finished!", "success"); }
  }, [left, running, push]);
  useEffect(() => { // keep the screen awake while cooking, where supported
    let lock: { release: () => Promise<void> } | undefined;
    (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<typeof lock> } }).wakeLock?.request("screen").then((l) => (lock = l)).catch(() => {});
    return () => { lock?.release().catch(() => {}); };
  }, []);

  const finish = useCallback(() => { if (recipe) addHistory(recipe.id); setDone(true); }, [recipe, addHistory]);

  if (!recipe || !step) {
    return <main className="grid min-h-screen place-items-center p-6 text-center"><div><p className="mb-4">Recipe not found.</p><Button href="/discover">Browse recipes</Button></div></main>;
  }
  if (done) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-leaf-soft text-leaf"><PartyPopper className="h-8 w-8" /></span>
        <h1 className="font-display text-3xl font-semibold">Enjoy your {recipe.name}!</h1>
        <p className="text-muted">Added to your cooking history.</p>
        {recipe.storageNote && <p className="rounded-xl bg-sunken p-3 text-sm"><span className="font-medium">Storage: </span>{recipe.storageNote}</p>}
        <div className="flex gap-2"><Button href={`/recipe/${recipe.id}`} variant="ghost">Back to recipe</Button><Button href="/">Home</Button></div>
      </main>
    );
  }

  const last = i === recipe.steps.length - 1;
  const usesHeat = recipe.equipment.every((s) => s.some((e) => ["gas", "induction", "oven", "airFryer", "microwave", "kettle", "riceCooker"].includes(e)));
  return (
    <main className="fixed inset-0 z-50 flex flex-col bg-bg">
      <header className="flex items-center gap-3 px-4 py-3">
        <Link href={`/recipe/${recipe.id}`} aria-label="Exit cooking mode" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sunken"><X className="h-5 w-5" /></Link>
        <div className="flex-1">
          <div className="h-1.5 overflow-hidden rounded-full bg-sunken" role="progressbar" aria-valuemin={1} aria-valuemax={recipe.steps.length} aria-valuenow={i + 1}>
            <div className="h-full bg-leaf transition-all" style={{ width: `${((i + 1) / recipe.steps.length) * 100}%` }} />
          </div>
        </div>
        <span className="text-sm tabular-nums text-muted">{i + 1}/{recipe.steps.length}</span>
        <button onClick={() => setShowIng(true)} aria-label="Show ingredients" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sunken"><ListChecks className="h-5 w-5" /></button>
      </header>

      <section className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-6 overflow-y-auto px-6">
        <p className="text-sm font-medium uppercase tracking-wider text-leaf">Step {i + 1}</p>
        <p className="font-display text-2xl font-medium leading-snug sm:text-3xl">{step.text}</p>
        {step.warning && <p className="flex gap-2 rounded-xl bg-saffron-soft p-3 text-sm"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{step.warning}</p>}
        {step.timerSeconds && (
          <div className="flex items-center justify-between rounded-2xl border border-line bg-surface p-4 shadow-card">
            <span className="font-display text-4xl tabular-nums" aria-live="off">{mmss(left)}</span>
            <div className="flex gap-2">
              <Button variant={running ? "secondary" : "primary"} onClick={() => (left <= 0 ? (setLeft(step.timerSeconds!), setRunning(true)) : setRunning(!running))}>
                {running ? <><Pause className="h-4 w-4" aria-hidden />Pause</> : <><Play className="h-4 w-4" aria-hidden />{left > 0 && left < step.timerSeconds ? "Resume" : "Start"}</>}
              </Button>
              <Button variant="ghost" aria-label="Reset timer" onClick={() => { setRunning(false); setLeft(step.timerSeconds!); }}><RotateCcw className="h-4 w-4" /></Button>
            </div>
          </div>
        )}
        {i === 0 && usesHeat && <p className="text-xs text-muted">Never leave heat or hot appliances unattended. Keep a dry cloth handy for hot items.</p>}
      </section>

      <footer className="mx-auto flex w-full max-w-xl gap-3 px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
        <Button variant="ghost" size="lg" disabled={i === 0} onClick={() => setI(i - 1)} aria-label="Previous step"><ArrowLeft className="h-5 w-5" /></Button>
        <Button size="lg" className="flex-1" onClick={() => (last ? finish() : setI(i + 1))}>{last ? "Finish" : <>Next step<ArrowRight className="h-5 w-5" aria-hidden /></>}</Button>
      </footer>

      <Sheet open={showIng} onClose={() => setShowIng(false)} title="Ingredients">
        <ul className="space-y-2">
          {visibleIngredients(recipe, profile).map((l) => (
            <li key={l.ingredientId} className="flex justify-between"><span>{ingredientName(INGREDIENT_MAP[l.ingredientId], profile.lang)}{l.optional && <span className="text-muted"> (optional)</span>}</span>
              <span className="text-muted">{l.qty} {UNIT_LABEL[l.unit]}</span></li>
          ))}
        </ul>
      </Sheet>
      <ToastViewport />
    </main>
  );
}
