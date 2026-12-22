import { NextResponse } from "next/server";
import { LOCALE_MAP, type LocaleCode } from "@/lib/i18n/locales";
import {
  GEMINI_MODELS,
  getGeminiClients,
  handleGeminiError,
  isGeminiConfigured,
  missingKeyResponse,
} from "@/lib/server/gemini";

export const runtime = "nodejs";

const MAX_AUDIO_BYTES = 10 * 1024 * 1024;

function normalizeAudioMime(
  raw: string
): "audio/wav" | "audio/mp3" | "audio/ogg" | "audio/webm" | "audio/flac" | "audio/aac" {
  const lower = (raw || "").toLowerCase().split(";")[0].trim();
  if (lower === "audio/wav" || lower === "audio/x-wav") return "audio/wav";
  if (lower === "audio/mpeg" || lower === "audio/mp3") return "audio/mp3";
  if (lower === "audio/ogg") return "audio/ogg";
  if (lower === "audio/flac") return "audio/flac";
  if (lower === "audio/aac" || lower === "audio/mp4" || lower === "audio/m4a" || lower === "audio/x-m4a") {
    return "audio/aac";
  }
  return "audio/webm";
}

export async function POST(req: Request) {
  if (!isGeminiConfigured()) {
    return missingKeyResponse();
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form data with audio." }, { status: 400 });
  }

  const audio = formData.get("audio");
  if (!(audio instanceof File)) {
    return NextResponse.json({ error: "No audio recording was received." }, { status: 400 });
  }

  if (audio.size === 0 || audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json(
      { error: "Audio clip must be between 1 byte and 10 MB." },
      { status: 400 }
    );
  }

  const rawLocale = String(formData.get("locale") ?? "en");
  const autoDetect = String(formData.get("autoDetect") ?? "true") === "true";
  const localeCode = (rawLocale in LOCALE_MAP ? rawLocale : "en") as LocaleCode;
  const localeMeta = LOCALE_MAP[localeCode];

  const instruction = autoDetect
    ? `Transcribe this spoken audio accurately and naturally. The speaker may use Indian English or any of the 22 Eighth Schedule Indian languages (Hindi, Kannada, Telugu, Tamil, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, Urdu, Konkani, Manipuri, Nepali, Sanskrit, Sindhi, Kashmiri, Maithili, Dogri, Bodo, Santali) or natural code-mixing (like Hinglish, Kanglish, Tanglish). If unsure, prefer ${localeMeta.englishName} (${localeMeta.nativeName}, ${localeMeta.script} script). Write the spoken words cleanly in their native script with natural punctuation. Return only the exact transcript text, nothing else.`
    : `Transcribe this spoken audio accurately verbatim in ${localeMeta.englishName} (${localeMeta.nativeName}) using its authentic ${localeMeta.script} script. Return only the transcript text, nothing else.`;

  try {
    const buffer = Buffer.from(await audio.arrayBuffer());
    const base64Audio = buffer.toString("base64");
    const mimeType = normalizeAudioMime(audio.type);

    const { audioAi } = getGeminiClients();

    const interaction = await audioAi.interactions.create({
      model: GEMINI_MODELS.transcribe,
      store: false,
      input: [
        {
          type: "audio",
          data: base64Audio,
          mime_type: mimeType,
        },
        {
          type: "text",
          text: instruction,
        },
      ],
    });

    const transcript = (interaction.output_text ?? "").trim();
    return NextResponse.json({
      transcript,
      locale: localeCode,
      engineMode: `Gemini Listen (${GEMINI_MODELS.transcribe})`,
    });
  } catch (err) {
    return handleGeminiError(err, "audio transcription");
  }
}
