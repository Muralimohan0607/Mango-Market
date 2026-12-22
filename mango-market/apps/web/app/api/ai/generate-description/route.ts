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

interface GenerateDescriptionBody {
  variety?: string;
  state?: string;
  district?: string;
  grade?: string;
  packaging?: string;
  tone?: "professional" | "retail" | "export";
  isOrganic?: boolean;
  giTagged?: boolean;
  locale?: string;
}

export async function POST(req: Request) {
  if (!isGeminiConfigured()) {
    return missingKeyResponse();
  }

  let body: GenerateDescriptionBody;
  try {
    body = (await req.json()) as GenerateDescriptionBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const variety = String(body.variety ?? "").trim().slice(0, 80);
  const state = String(body.state ?? "").trim().slice(0, 80);
  const district = String(body.district ?? "").trim().slice(0, 80);
  const grade = String(body.grade ?? "Grade A").trim().slice(0, 60);
  const packaging = String(body.packaging ?? "10 kg ventilated carton").trim().slice(0, 120);
  const tone =
    body.tone === "retail" || body.tone === "export" ? body.tone : "professional";
  const isOrganic = Boolean(body.isOrganic);
  const giTagged = Boolean(body.giTagged);

  if (!variety || !state || !district) {
    return NextResponse.json(
      { error: "Variety, state, and district are required." },
      { status: 400 }
    );
  }

  const localeCode = (
    body.locale && body.locale in LOCALE_MAP ? body.locale : "en"
  ) as LocaleCode;
  const localeMeta = LOCALE_MAP[localeCode];

  try {
    const { ai } = getGeminiClients();

    const toneGuide =
      tone === "export"
        ? "Write for international export buyers: highlight cold-chain readiness, phytosanitary verification, and uniform grading without inventing certificates."
        : tone === "retail"
        ? "Write warmly for Indian families and retail quick-commerce shoppers: focus on aroma, natural ripening, sweetness, and safe delivery."
        : "Write concisely for Indian wholesale mandi and B2B buyers: emphasize origin authenticity, lot consistency, packaging, and direct packhouse dispatch.";

    const prompt = [
      `Write one polished marketplace listing description (3 to 4 sentences, no markdown headings, no bullet lists, no invented claims or fake prices).`,
      `Language: ${localeMeta.englishName} (${localeMeta.nativeName}) written in its natural ${localeMeta.script} script.`,
      `Mango Variety: ${variety}`,
      `Origin: ${district}, ${state}, India`,
      `Commercial Grade: ${grade}`,
      `Packaging: ${packaging}`,
      `GI Tagged: ${giTagged ? "Yes" : "No"}`,
      `Organic Certified: ${isOrganic ? "Yes" : "No"}`,
      `Tone: ${toneGuide}`,
    ].join("\n");

    const interaction = await ai.interactions.create({
      model: GEMINI_MODELS.textVision,
      store: false,
      system_instruction:
        "You are an Indian agri-commerce copywriter for Mango Market. Return only the listing description text in the requested language and script, with no quotation marks or extra preamble.",
      input: prompt,
    });

    const description = (interaction.output_text ?? "").trim();
    if (!description) {
      return NextResponse.json(
        { error: "Gemini returned an empty description. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      description,
      locale: localeCode,
      engineMode: `Gemini (${GEMINI_MODELS.textVision})`,
    });
  } catch (err) {
    return handleGeminiError(err, "description generation");
  }
}
