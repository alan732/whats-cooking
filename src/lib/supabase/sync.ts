import type { SupabaseClient } from "@supabase/supabase-js";

export const SYNC_KEYS = ["wc-profile", "wc-kitchen", "wc-library", "wc-pantry", "wc-plan"];

/** Manual, explicit sync: last upload wins. No silent background merging, so users never lose data unknowingly. */
export async function uploadAll(sb: SupabaseClient, userId: string): Promise<void> {
  const data: Record<string, unknown> = {};
  for (const k of SYNC_KEYS) { const v = localStorage.getItem(k); if (v) data[k] = JSON.parse(v); }
  const { error } = await sb.from("user_data").upsert({ user_id: userId, data, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function downloadAll(sb: SupabaseClient, userId: string): Promise<boolean> {
  const { data, error } = await sb.from("user_data").select("data").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  if (!data?.data) return false;
  for (const k of SYNC_KEYS) if (data.data[k]) localStorage.setItem(k, JSON.stringify(data.data[k]));
  return true;
}
