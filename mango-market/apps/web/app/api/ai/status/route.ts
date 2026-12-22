import { NextResponse } from "next/server";
import { GEMINI_MODELS, getActiveGeminiKey } from "@/lib/server/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const { key, source } = getActiveGeminiKey();
  return NextResponse.json({
    geminiConfigured: key.length > 0,
    keySource: source,
    models: GEMINI_MODELS,
  });
}
