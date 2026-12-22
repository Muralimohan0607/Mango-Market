import { NextResponse } from "next/server";
import {
  GEMINI_MODELS,
  extractJsonObject,
  getGeminiClients,
  handleGeminiError,
  isGeminiConfigured,
  missingKeyResponse,
} from "@/lib/server/gemini";

export const runtime = "nodejs";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

interface GeminiAssessmentPayload {
  predictedGrade?: string;
  predictedRipeness?: string;
  confidencePct?: number;
  yellowRatio?: number;
  greenRatio?: number;
  defects?: string[];
  summary?: string;
  disclaimer?: string;
}

export async function POST(req: Request) {
  if (!isGeminiConfigured()) {
    return missingKeyResponse();
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form data with an image file." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please attach a mango image file." }, { status: 400 });
  }

  const mimeType = file.type;
  if (!ALLOWED_IMAGE_TYPES.has(mimeType)) {
    return NextResponse.json(
      { error: "Unsupported image format. Please upload a JPEG, PNG, or WebP image." },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "Image must be smaller than 8 MB." },
      { status: 400 }
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64Data = buffer.toString("base64");
    const { ai } = getGeminiClients();

    const interaction = await ai.interactions.create({
      model: GEMINI_MODELS.textVision,
      store: false,
      system_instruction:
        "You are an experienced Indian mango quality inspector advising farmers and traders. Visually inspect the uploaded image honestly. If the image is not a mango, set predictedGrade to 'Not a Mango', predictedRipeness to 'N/A', confidencePct to 95, yellowRatio and greenRatio to 0, and explain clearly in summary. Always keep ratios and confidencePct as integers between 0 and 100. Always remind users that final commercial grading requires physical inspection.",
      input: [
        {
          type: "text",
          text: "Assess this mango photo for commercial grade (Export A+, Grade A, Grade B, Processing, or Needs Manual Review), ripeness stage, approximate golden-yellow peel %, green peel %, visible surface defects or bruises, and a short farmer-friendly summary. Return strict JSON matching the schema.",
        },
        {
          type: "image",
          data: base64Data,
          mime_type: mimeType as "image/jpeg" | "image/png" | "image/webp",
        },
      ],
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            predictedGrade: { type: "string" },
            predictedRipeness: { type: "string" },
            confidencePct: { type: "integer" },
            yellowRatio: { type: "integer" },
            greenRatio: { type: "integer" },
            defects: {
              type: "array",
              items: { type: "string" },
            },
            summary: { type: "string" },
            disclaimer: { type: "string" },
          },
          required: [
            "predictedGrade",
            "predictedRipeness",
            "confidencePct",
            "yellowRatio",
            "greenRatio",
            "defects",
            "summary",
            "disclaimer",
          ],
        },
      },
    });

    const parsed = extractJsonObject<GeminiAssessmentPayload>(interaction.output_text ?? "");
    if (!parsed) {
      return NextResponse.json(
        { error: "Received an unreadable assessment response from Gemini. Please try again." },
        { status: 502 }
      );
    }

    const clamp = (v: unknown, fallback: number) => {
      const n = Number(v);
      if (!Number.isFinite(n)) return fallback;
      return Math.max(0, Math.min(100, Math.round(n)));
    };

    return NextResponse.json({
      filename: file.name,
      engineMode: `Gemini Vision (${GEMINI_MODELS.textVision})`,
      predictedGrade: String(parsed.predictedGrade || "Needs Review").slice(0, 80),
      predictedRipeness: String(parsed.predictedRipeness || "Indeterminate").slice(0, 120),
      confidencePct: clamp(parsed.confidencePct, 65),
      yellowRatio: clamp(parsed.yellowRatio, 0),
      greenRatio: clamp(parsed.greenRatio, 0),
      defects: Array.isArray(parsed.defects)
        ? parsed.defects.map((d) => String(d).slice(0, 120)).slice(0, 6)
        : [],
      summary: String(parsed.summary || "").slice(0, 500),
      disclaimer:
        String(parsed.disclaimer || "").slice(0, 300) ||
        "Advisory AI assessment only — physical inspection determines final commercial grade.",
    });
  } catch (err) {
    return handleGeminiError(err, "image assessment");
  }
}
