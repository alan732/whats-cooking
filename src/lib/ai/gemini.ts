// Server-only helper. The API key is read from the environment and never sent to the browser.
export const aiAvailable = () => !!process.env.GEMINI_API_KEY;

export async function geminiJSON(parts: unknown[]): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("NO_KEY");
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: "application/json", temperature: 0.4 } }),
  });
  if (!res.ok) throw new Error(`GEMINI_${res.status}`);
  const text = (await res.json())?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof text !== "string") throw new Error("EMPTY");
  return JSON.parse(text);
}

const hits = new Map<string, number[]>();
/** Tiny in-memory limiter (per server instance): 20 AI calls per IP per hour. Use a shared store in production. */
export function rateLimited(req: Request): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now(); const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  if (recent.length >= 20) { hits.set(ip, recent); return true; }
  hits.set(ip, [...recent, now]); return false;
}
