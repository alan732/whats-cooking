"use client";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Sheet } from "@/components/ui/Sheet";
import { getSupabase } from "@/lib/supabase/client";
import { downloadAll, uploadAll } from "@/lib/supabase/sync";
import { useToast } from "@/store/toast";

export function AccountCard() {
  const sb = getSupabase();
  const push = useToast((s) => s.push);
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [newPw, setNewPw] = useState("");
  const [busy, setBusy] = useState(false); const [del, setDel] = useState(false);

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  if (!sb) return <p className="rounded-xl bg-sunken p-3 text-sm text-muted">Demo mode: accounts and cloud backup are unavailable because Supabase isn&apos;t configured. Your data stays on this device.</p>;

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(true);
    try { await fn(); } catch (e) { push(e instanceof Error ? e.message : `${label} failed`, "error"); } finally { setBusy(false); }
  }
  const valid = /^\S+@\S+\.\S+$/.test(email) && pw.length >= 8;

  if (!session) {
    return (
      <div className="space-y-3">
        <Input type="email" value={email} placeholder="Email" aria-label="Email" autoComplete="email" onChange={(e) => setEmail(e.target.value)} />
        <Input type="password" value={pw} placeholder="Password (8+ characters)" aria-label="Password" autoComplete="current-password" onChange={(e) => setPw(e.target.value)} />
        <div className="flex gap-2">
          <Button loading={busy} disabled={!valid} onClick={() => run("Sign in", async () => { const { error } = await sb.auth.signInWithPassword({ email, password: pw }); if (error) throw error; push("Signed in", "success"); })}>Sign in</Button>
          <Button variant="ghost" loading={busy} disabled={!valid} onClick={() => run("Sign up", async () => { const { data, error } = await sb.auth.signUp({ email, password: pw }); if (error) throw error; push(data.session ? "Account created" : "Check your email to confirm your account", "success"); })}>Create account</Button>
        </div>
      </div>
    );
  }
  const uid = session.user.id;
  return (
    <div className="space-y-3">
      <p className="text-sm">Signed in as <span className="font-medium">{session.user.email}</span></p>
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" loading={busy} onClick={() => run("Upload", async () => { await uploadAll(sb, uid); push("Backed up to the cloud", "success"); })}>Back up to cloud</Button>
        <Button variant="ghost" loading={busy} onClick={() => run("Restore", async () => { const ok = await downloadAll(sb, uid); if (!ok) return push("No cloud backup found"); push("Restored. Reloading…", "success"); setTimeout(() => location.reload(), 600); })}>Restore from cloud</Button>
        <Button variant="ghost" onClick={() => sb.auth.signOut()}>Sign out</Button>
      </div>
      <div className="flex gap-2">
        <Input type="password" value={newPw} placeholder="New password (8+ characters)" aria-label="New password" autoComplete="new-password" onChange={(e) => setNewPw(e.target.value)} />
        <Button variant="ghost" disabled={newPw.length < 8} loading={busy} onClick={() => run("Password", async () => { const { error } = await sb.auth.updateUser({ password: newPw }); if (error) throw error; setNewPw(""); push("Password updated", "success"); })}>Change</Button>
      </div>
      <Button variant="danger" onClick={() => setDel(true)}>Delete account</Button>
      <Sheet open={del} onClose={() => setDel(false)} title="Delete your account?">
        <p className="mb-4 text-sm text-muted">Your account and cloud backup are permanently deleted. Data on this device is kept unless you delete it in Privacy.</p>
        <div className="flex gap-2"><Button variant="ghost" onClick={() => setDel(false)}>Cancel</Button>
          <Button variant="danger" loading={busy} onClick={() => run("Delete", async () => {
            const r = await fetch("/api/account/delete", { method: "POST", headers: { Authorization: `Bearer ${session.access_token}` } });
            if (!r.ok) throw new Error("Account deletion isn't available (server key missing).");
            await sb.auth.signOut(); setDel(false); push("Account deleted", "success");
          })}>Delete permanently</Button></div>
      </Sheet>
    </div>
  );
}
