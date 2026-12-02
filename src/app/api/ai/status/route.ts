import { NextResponse } from "next/server";
import { aiAvailable } from "@/lib/ai/gemini";

export const dynamic = "force-dynamic";
export function GET() { return NextResponse.json({ available: aiAvailable() }); }
