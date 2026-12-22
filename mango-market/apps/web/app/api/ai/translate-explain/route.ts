import { NextResponse } from "next/server";
import { LOCALE_MAP, type LocaleCode } from "@/lib/i18n/locales";
import { getFeaturesHubPack } from "@/lib/i18n/features-hub";
import {
  GEMINI_MODELS,
  getCachedValue,
  getGeminiClients,
  getTextCacheKey,
  handleGeminiError,
  isGeminiConfigured,
  isRateLimitError,
  isTimeoutError,
  missingKeyResponse,
  runWithModelFallback,
  setCachedValue,
  textCache,
} from "@/lib/server/gemini";

export const runtime = "nodejs";

interface TranslateExplainBody {
  text?: string;
  title?: string;
  locale?: string;
  mode?: "translate" | "simplify";
}

function buildOfflineNativeGuide(localeCode: LocaleCode, title: string, rawText: string): string {
  const pack = getFeaturesHubPack(localeCode);
  const lower = `${title} ${rawText}`.toLowerCase();

  if (lower.includes("scanner") || lower.includes("disease") || lower.includes("leaf")) {
    return `${pack.features.scanner.title}: ${pack.features.scanner.description}`;
  }
  if (lower.includes("calendar") || lower.includes("spray")) {
    return `${pack.features.calendar.title}: ${pack.features.calendar.description}`;
  }
  if (lower.includes("profit") || lower.includes("calculator") || lower.includes("harvest")) {
    return `${pack.features.profit.title}: ${pack.features.profit.description}`;
  }
  if (lower.includes("ripeness") || lower.includes("subscription") || lower.includes("box")) {
    return `${pack.features.ripenessSubs.title}: ${pack.features.ripenessSubs.description}`;
  }
  if (lower.includes("humidity") || lower.includes("fungal") || lower.includes("alert")) {
    return `${pack.features.voiceHumidity.title}: ${pack.features.voiceHumidity.description}`;
  }
  if (lower.includes("wholesale") || lower.includes("sample") || lower.includes("bulk")) {
    return `${pack.features.wholesale.title}: ${pack.features.wholesale.description}`;
  }
  return `${pack.heroTitle}. ${pack.heroSubtitle}`;
}

export async function POST(req: Request) {
  if (!isGeminiConfigured()) {
    return missingKeyResponse();
  }

  let body: TranslateExplainBody;
  try {
    body = (await req.json()) as TranslateExplainBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const text = String(body.text ?? "").trim().slice(0, 2200);
  if (!text) {
    return NextResponse.json({ error: "Missing text to explain." }, { status: 400 });
  }

  const title = String(body.title ?? "Mango Market Feature").trim().slice(0, 120);
  const mode = body.mode === "translate" ? "translate" : "simplify";
  const localeCode = (
    body.locale && body.locale in LOCALE_MAP ? body.locale : "en"
  ) as LocaleCode;
  const meta = LOCALE_MAP[localeCode];

  const cacheKey = getTextCacheKey(["explain", localeCode, mode, title, text]);
  const cached = getCachedValue(textCache, cacheKey);
  if (cached) {
    return NextResponse.json({
      text: cached,
      locale: localeCode,
      languageName: meta.englishName,
      nativeName: meta.nativeName,
      dir: meta.dir,
      cached: true,
    });
  }

  const instruction = [
    `You are a helpful Indian mango farming & marketplace guide explaining features clearly.`,
    `TARGET LANGUAGE: Reply strictly in ${meta.englishName} (${meta.nativeName}) using authentic ${meta.script} script.`,
    mode === "translate"
      ? "Translate the provided content accurately and naturally into everyday spoken language. Keep numbers, currency (₹), percentages, and units accurate."
      : "Explain this clearly in 2 to 4 short, warm, easy-to-understand sentences so any farmer, shopkeeper, or family buyer immediately understands what it does and how to use it. Avoid jargon.",
    "Do NOT use markdown symbols (*, #, bullets, emojis) because the result may be read aloud directly via text-to-speech.",
  ].join("\n");

  try {
    const { ai } = getGeminiClients();

    const { result: interaction, modelUsed } = await runWithModelFallback(
      (model) =>
        ai.interactions.create({
          model,
          store: false,
          system_instruction: instruction,
          input: `Feature / Topic: ${title}\n\nContent:\n${text}`,
        }),
      [GEMINI_MODELS.textLite, GEMINI_MODELS.textVision],
      { timeoutMs: 8000 }
    );

    const result = (interaction.output_text ?? "").trim();
    if (!result) {
      return NextResponse.json(
        { error: "Could not prepare an explanation right now." },
        { status: 502 }
      );
    }

    setCachedValue(textCache, cacheKey, result, 60 * 60 * 1000);

    return NextResponse.json({
      text: result,
      locale: localeCode,
      languageName: meta.englishName,
      nativeName: meta.nativeName,
      dir: meta.dir,
      modelUsed,
    });
  } catch (err) {
    if (isRateLimitError(err) || isTimeoutError(err)) {
      const offlineText = buildOfflineNativeGuide(localeCode, title, text);
      return NextResponse.json({
        text: offlineText,
        locale: localeCode,
        languageName: meta.englishName,
        nativeName: meta.nativeName,
        dir: meta.dir,
        fallback: true,
        notice:
          "Shown from the built-in 23-language guide while the live AI quota resets.",
      });
    }
    return handleGeminiError(err, "translate and explain feature");
  }
}
