import { NextResponse } from "next/server";
import { MANGO_DISEASES, TREATMENT_LIQUIDS } from "@/lib/crop-care-data";
import { LOCALE_MAP, type LocaleCode } from "@/lib/i18n/locales";
import {
  GEMINI_MODELS,
  extractJsonObject,
  getGeminiClients,
  handleGeminiError,
  isGeminiConfigured,
  missingKeyResponse,
  runWithModelFallback,
} from "@/lib/server/gemini";

export const runtime = "nodejs";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

interface DiagnosePayload {
  isMangoPlant?: boolean;
  isHealthy?: boolean;
  matchedDiseaseId?: string;
  diseaseName?: string;
  scientificName?: string;
  plantPart?: string;
  severity?: "Healthy" | "Low" | "Moderate" | "High";
  confidencePct?: number;
  visibleSymptoms?: string[];
  immediateActions?: string[];
  organicAdvice?: string;
  recommendedLiquidIds?: string[];
  disclaimer?: string;
}

const DISEASE_IDS_PROMPT = MANGO_DISEASES.map((d) => `${d.id}: ${d.name} (${d.scientificName})`).join(
  "\n"
);
const LIQUID_IDS_PROMPT = TREATMENT_LIQUIDS.map(
  (p) => `${p.id}: ${p.name} (${p.isOrganic ? "Organic" : "Targeted"} - ${p.activeIngredient})`
).join("\n");

export async function POST(req: Request) {
  if (!isGeminiConfigured()) {
    return missingKeyResponse();
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart form data with a photo." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Please attach a mango leaf, flower, or fruit photo." },
      { status: 400 }
    );
  }

  const mimeType = file.type;
  if (!ALLOWED_IMAGE_TYPES.has(mimeType)) {
    return NextResponse.json(
      { error: "Please upload a JPEG, PNG, or WebP photo." },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Photo must be smaller than 8 MB." }, { status: 400 });
  }

  const rawLocale = String(formData.get("locale") ?? "en");
  const localeCode = (rawLocale in LOCALE_MAP ? rawLocale : "en") as LocaleCode;
  const localeMeta = LOCALE_MAP[localeCode];

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64Data = buffer.toString("base64");
    const { ai } = getGeminiClients();

    const { result: interaction, modelUsed } = await runWithModelFallback((model) =>
      ai.interactions.create({
        model,
        store: false,
        system_instruction: [
          "You are an experienced Indian mango plant pathologist advising orchard farmers.",
          `OUTPUT LANGUAGE RULE: Write diseaseName, plantPart, visibleSymptoms, immediateActions, organicAdvice, and disclaimer strictly in ${localeMeta.englishName} (${localeMeta.nativeName}) using authentic ${localeMeta.script} script in simple farmer-friendly language. Keep scientificName in Latin, severity strictly as one of 'Healthy', 'Low', 'Moderate', 'High', and keep matchedDiseaseId and recommendedLiquidIds as exact English IDs from the lists below.`,
          "Inspect the uploaded photo honestly. If it is NOT a mango leaf, branch, flower panicle, or mango fruit, set isMangoPlant to false, isHealthy to false, severity to 'Low', confidencePct to 95, and explain clearly in organicAdvice.",
          "If the plant looks healthy with no obvious disease, set isHealthy to true, severity to 'Healthy', matchedDiseaseId to '', and suggest light preventive organic care.",
          "When choosing matchedDiseaseId, pick ONLY from these exact IDs if it matches (otherwise leave empty string):",
          DISEASE_IDS_PROMPT,
          "When choosing recommendedLiquidIds, pick 1 to 3 relevant IDs ONLY from this exact list:",
          LIQUID_IDS_PROMPT,
          "Prefer including at least one organic liquid option. Always keep confidencePct between 0 and 100.",
          "Always note in disclaimer that lab/KVK field inspection confirms final diagnosis.",
        ].join("\n"),
        input: [
          {
            type: "text",
            text: `Diagnose any visible mango disease, pest-linked mould, or deficiency in this photo and recommend practical immediate actions plus matching liquids from our catalog. Respond in ${localeMeta.englishName} (${localeMeta.nativeName}) and return strict JSON matching the schema.`,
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
              isMangoPlant: { type: "boolean" },
              isHealthy: { type: "boolean" },
              matchedDiseaseId: { type: "string" },
              diseaseName: { type: "string" },
              scientificName: { type: "string" },
              plantPart: { type: "string" },
              severity: { type: "string" },
              confidencePct: { type: "integer" },
              visibleSymptoms: { type: "array", items: { type: "string" } },
              immediateActions: { type: "array", items: { type: "string" } },
              organicAdvice: { type: "string" },
              recommendedLiquidIds: { type: "array", items: { type: "string" } },
              disclaimer: { type: "string" },
            },
            required: [
              "isMangoPlant",
              "isHealthy",
              "matchedDiseaseId",
              "diseaseName",
              "scientificName",
              "plantPart",
              "severity",
              "confidencePct",
              "visibleSymptoms",
              "immediateActions",
              "organicAdvice",
              "recommendedLiquidIds",
              "disclaimer",
            ],
          },
        },
      })
    );

    const parsed = extractJsonObject<DiagnosePayload>(interaction.output_text ?? "");
    if (!parsed) {
      return NextResponse.json(
        { error: "Received an unreadable diagnosis from Gemini. Please try again." },
        { status: 502 }
      );
    }

    const validDiseaseIds = new Set(MANGO_DISEASES.map((d) => d.id));
    const validLiquidIds = new Set(TREATMENT_LIQUIDS.map((p) => p.id));

    const matchedDiseaseId =
      parsed.matchedDiseaseId && validDiseaseIds.has(parsed.matchedDiseaseId)
        ? parsed.matchedDiseaseId
        : "";

    const recommendedLiquidIds = Array.isArray(parsed.recommendedLiquidIds)
      ? parsed.recommendedLiquidIds
          .map((id) => String(id))
          .filter((id) => validLiquidIds.has(id))
          .slice(0, 3)
      : [];

    const conf = Number(parsed.confidencePct);
    const confidencePct = Number.isFinite(conf)
      ? Math.max(0, Math.min(100, Math.round(conf)))
      : 65;

    return NextResponse.json({
      filename: file.name,
      engineMode: `Gemini Vision (${modelUsed})`,
      isMangoPlant: Boolean(parsed.isMangoPlant),
      isHealthy: Boolean(parsed.isHealthy),
      matchedDiseaseId,
      diseaseName: String(parsed.diseaseName || "Needs Field Review").slice(0, 100),
      scientificName: String(parsed.scientificName || "").slice(0, 100),
      plantPart: String(parsed.plantPart || "Mango plant").slice(0, 60),
      severity: ["Healthy", "Low", "Moderate", "High"].includes(String(parsed.severity))
        ? parsed.severity
        : "Moderate",
      confidencePct,
      visibleSymptoms: Array.isArray(parsed.visibleSymptoms)
        ? parsed.visibleSymptoms.map((s) => String(s).slice(0, 160)).slice(0, 5)
        : [],
      immediateActions: Array.isArray(parsed.immediateActions)
        ? parsed.immediateActions.map((s) => String(s).slice(0, 180)).slice(0, 5)
        : [],
      organicAdvice: String(parsed.organicAdvice || "").slice(0, 500),
      recommendedLiquidIds,
      disclaimer:
        String(parsed.disclaimer || "").slice(0, 260) ||
        "Advisory visual scan only — confirm severe infections with your local KVK or agronomist.",
    });
  } catch (err) {
    return handleGeminiError(err, "disease photo diagnosis");
  }
}
