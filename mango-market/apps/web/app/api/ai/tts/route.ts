import { NextResponse } from "next/server";
import { LOCALE_MAP, type LocaleCode } from "@/lib/i18n/locales";
import {
  audioCache,
  getCachedValue,
  getTextCacheKey,
  setCachedValue,
} from "@/lib/server/gemini";

export const runtime = "nodejs";

interface TtsBody {
  text?: string;
  locale?: string;
  voice?: string;
}

// Native regional language voice map (no AI TTS quota limits or delays).
// Direct support for 12 major languages + script-compatible fallback for regional Devanagari,
// Bengali-Assamese, and Perso-Arabic languages.
const REGIONAL_TTS_LANG_MAP: Partial<Record<LocaleCode, string>> = {
  en: "en",
  hi: "hi",
  kn: "kn",
  te: "te",
  ta: "ta",
  ml: "ml",
  mr: "mr",
  bn: "bn",
  gu: "gu",
  pa: "pa",
  ur: "ur",
  ne: "ne",
  // Script-compatible regional fallbacks (Devanagari -> hi, Bengali-Assamese -> bn, Perso-Arabic -> ur)
  sa: "hi",
  kok: "hi",
  mai: "hi",
  doi: "hi",
  brx: "hi",
  as: "bn",
  ks: "ur",
  sd: "ur",
};

function splitIntoSpeechChunks(text: string, maxChars = 155): string[] {
  const cleaned = text
    .replace(/[*_`#>~]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxChars) return [cleaned];

  // Split at Indic & Latin sentence boundaries first
  const sentences = cleaned
    .split(/(?<=[.!?।॥۔])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = "";

  const pushPieces = (segment: string) => {
    const words = segment.split(/\s+/).filter(Boolean);
    let buf = "";
    for (const word of words) {
      if (buf && buf.length + 1 + word.length > maxChars) {
        chunks.push(buf);
        buf = word;
      } else {
        buf = buf ? `${buf} ${word}` : word;
      }
      while (buf.length > maxChars) {
        chunks.push(buf.slice(0, maxChars));
        buf = buf.slice(maxChars);
      }
    }
    if (buf) {
      current = buf;
    }
  };

  for (const sentence of sentences) {
    if (sentence.length > maxChars) {
      if (current) {
        chunks.push(current);
        current = "";
      }
      pushPieces(sentence);
      continue;
    }
    if (current && current.length + 1 + sentence.length > maxChars) {
      chunks.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) chunks.push(current);

  return chunks.slice(0, 8);
}

async function fetchRegionalMp3Base64(
  text: string,
  localeCode: LocaleCode
): Promise<{ audioBase64: string; mimeType: string; mappedLang: string } | null> {
  const mappedLang = REGIONAL_TTS_LANG_MAP[localeCode];
  if (!mappedLang) return null;

  const chunks = splitIntoSpeechChunks(text, 155);
  if (chunks.length === 0) return null;

  const buffers: Buffer[] = [];
  for (let i = 0; i < chunks.length; i += 3) {
    const batch = chunks.slice(i, i + 3);
    const results = await Promise.all(
      batch.map(async (chunk) => {
        const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
          mappedLang
        )}&q=${encodeURIComponent(chunk)}`;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        try {
          const res = await fetch(url, {
            headers: { "User-Agent": "Mozilla/5.0" },
            signal: controller.signal,
          });
          if (!res.ok) return null;
          const contentType = res.headers.get("content-type") ?? "";
          if (!contentType.includes("audio")) return null;
          const arr = await res.arrayBuffer();
          return arr.byteLength > 0 ? Buffer.from(arr) : null;
        } catch {
          return null;
        } finally {
          clearTimeout(timer);
        }
      })
    );
    for (const buf of results) {
      if (!buf) return null;
      buffers.push(buf);
    }
  }

  if (buffers.length === 0) return null;
  return {
    audioBase64: Buffer.concat(buffers).toString("base64"),
    mimeType: "audio/mpeg",
    mappedLang,
  };
}

export async function POST(req: Request) {
  let body: TtsBody;
  try {
    body = (await req.json()) as TtsBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const text = String(body.text ?? "")
    .replace(/[*_`#>~]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1200);
  if (!text) {
    return NextResponse.json({ error: "Text is required for speech synthesis." }, { status: 400 });
  }

  const localeCode = (
    body.locale && body.locale in LOCALE_MAP ? body.locale : "en"
  ) as LocaleCode;
  const localeMeta = LOCALE_MAP[localeCode];

  const cacheKey = getTextCacheKey(["regional-tts", localeCode, text]);
  const cachedAudio = getCachedValue(audioCache, cacheKey);
  if (cachedAudio) {
    return NextResponse.json({
      audioBase64: cachedAudio.audioBase64,
      mimeType: cachedAudio.mimeType,
      locale: localeCode,
      cached: true,
      engineMode: `Regional Voice (${localeMeta.nativeName})`,
    });
  }

  const regionalAudio = await fetchRegionalMp3Base64(text, localeCode);
  if (regionalAudio) {
    setCachedValue(
      audioCache,
      cacheKey,
      { audioBase64: regionalAudio.audioBase64, mimeType: regionalAudio.mimeType },
      2 * 60 * 60 * 1000
    );
    const isExact = regionalAudio.mappedLang === localeCode;
    return NextResponse.json({
      audioBase64: regionalAudio.audioBase64,
      mimeType: regionalAudio.mimeType,
      locale: localeCode,
      engineMode: isExact
        ? `Regional Voice (${localeMeta.nativeName})`
        : `Regional Script Voice (${localeMeta.nativeName})`,
    });
  }

  return NextResponse.json(
    {
      error: `Direct ${localeMeta.englishName} (${localeMeta.nativeName}) regional voice is not available on this server yet.`,
      code: "REGIONAL_VOICE_UNAVAILABLE",
    },
    { status: 404 }
  );
}
