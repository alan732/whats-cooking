import { NextResponse } from "next/server";
import { aiAvailable, geminiJSON, rateLimited } from "@/lib/ai/gemini";
import { detectRequestSchema, detectResponseSchema } from "@/lib/ai/schema";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!aiAvailable()) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  if (rateLimited(req)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const body = detectRequestSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const out = await geminiJSON([
      { text: 'List the raw food ingredients you can clearly see in this photo. Be conservative; do not guess hidden or packaged contents. Return ONLY JSON: {"ingredients":["name",...]} using simple English names.' },
      { inline_data: { mime_type: body.data.mime, data: body.data.image } },
    ]);
    const parsed = detectResponseSchema.safeParse(out);
    if (!parsed.success) return NextResponse.json({ error: "invalid_output" }, { status: 502 });
    return NextResponse.json(parsed.data);
  } catch {
    return NextResponse.json({ error: "ai_failed" }, { status: 502 });
  }
}
