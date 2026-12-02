"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChefHat, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { ToastViewport } from "@/components/ui/ToastViewport";
import { useHydrated } from "@/hooks/useHydrated";
import { getSupabase } from "@/lib/supabase/client";
import { downloadAll } from "@/lib/supabase/sync";
import { useProfile } from "@/store/profile";
import { useToast } from "@/store/toast";

const GUEST_KEY = "wc-auth-guest";

export default function AuthPage() {
  const ready = useHydrated();
  const router = useRouter();
  const sb = getSupabase();
  const push = useToast((s) => s.push);
  const onboarded = useProfile((s) => s.profile.onboarded);
  const updateProfile = useProfile((s) => s.update);

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!sb) {
      setChecking(false);
      return;
    }
    sb.auth.getSession().then(({ data }) => {
      if (data.session) {
        router.replace(onboarded ? "/" : "/onboarding");
      } else {
        setChecking(false);
      }
    });
  }, [ready, sb, onboarded, router]);

  const valid = /^\S+@\S+\.\S+$/.test(email) && pw.length >= 8;

  const continueAsGuest = () => {
    try {
      sessionStorage.setItem(GUEST_KEY, "1");
    } catch {
      // ignore
    }
    router.replace(onboarded ? "/" : "/onboarding");
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!sb || !valid) return;
    setBusy(true);
    setNotice(null);
    try {
      if (mode === "signin") {
        const { data, error } = await sb.auth.signInWithPassword({ email, password: pw });
        if (error) throw error;
        push("Signed in", "success");
        const uid = data.user?.id;
        if (uid) {
          const restored = await downloadAll(sb, uid).catch(() => false);
          if (restored) {
            window.location.href = "/";
            return;
          }
        }
        router.replace(onboarded ? "/" : "/onboarding");
      } else {
        const { data, error } = await sb.auth.signUp({ email, password: pw });
        if (error) throw error;
        if (name.trim()) updateProfile({ name: name.trim().slice(0, 30) });
        if (data.session) {
          push("Account created", "success");
          router.replace(onboarded ? "/" : "/onboarding");
        } else {
          const msg = "Account created! Check your email to confirm, or continue as guest below.";
          setNotice(msg);
          push("Check your email to confirm your account", "success");
        }
      }
    } catch (err) {
      push(err instanceof Error ? err.message : "Authentication failed", "error");
    } finally {
      setBusy(false);
    }
  }

  if (!ready || checking) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center space-y-4 p-6">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-10">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-leaf-soft text-leaf shadow-sm">
          <ChefHat className="h-7 w-7" />
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          What&apos;s Cooking?
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Good food. Small budget. Any kitchen.
        </p>
      </div>

      <Card className="space-y-5 p-6">
        {sb ? (
          <>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-sunken p-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signin"}
                onClick={() => { setMode("signin"); setNotice(null); }}
                className={`rounded-lg py-2 text-sm font-medium transition ${
                  mode === "signin" ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                onClick={() => { setMode("signup"); setNotice(null); }}
                className={`rounded-lg py-2 text-sm font-medium transition ${
                  mode === "signup" ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                Create account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === "signup" && (
                <Input
                  type="text"
                  value={name}
                  maxLength={30}
                  placeholder="Your name (optional)"
                  aria-label="Your name"
                  autoComplete="name"
                  onChange={(e) => setName(e.target.value)}
                />
              )}
              <Input
                type="email"
                value={email}
                placeholder="Email"
                aria-label="Email"
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                type="password"
                value={pw}
                placeholder="Password (8+ characters)"
                aria-label="Password"
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                onChange={(e) => setPw(e.target.value)}
              />
              {notice && (
                <p className="rounded-xl bg-leaf-soft px-3 py-2 text-xs font-medium text-leaf">
                  {notice}
                </p>
              )}
              <Button type="submit" className="w-full" loading={busy} disabled={!valid}>
                <Lock className="h-4 w-4" />
                {mode === "signin" ? "Sign in" : "Create account"}
              </Button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-line" />
              <span className="mx-3 text-xs text-muted">or</span>
              <div className="flex-grow border-t border-line" />
            </div>

            <Button type="button" variant="ghost" className="w-full" onClick={continueAsGuest}>
              <Sparkles className="h-4 w-4" />
              Continue as guest
            </Button>
          </>
        ) : (
          <div className="space-y-4 text-center">
            <p className="rounded-xl bg-sunken p-3 text-sm text-muted">
              Running in demo mode (Supabase not configured). Your kitchen profile and pantry stay on this device.
            </p>
            <Button type="button" className="w-full" onClick={continueAsGuest}>
              Continue to What&apos;s Cooking?
            </Button>
          </div>
        )}
      </Card>

      <ToastViewport />
    </main>
  );
}
