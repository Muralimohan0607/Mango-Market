import { NextResponse } from "next/server";
import { LOCALE_MAP, type LocaleCode } from "@/lib/i18n/locales";
import {
  GEMINI_MODELS,
  getGeminiClients,
  handleGeminiError,
  isGeminiConfigured,
  missingKeyResponse,
  runWithModelFallback,
} from "@/lib/server/gemini";

export const runtime = "nodejs";

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

interface VoiceAssistantBody {
  message?: string;
  locale?: string;
  autoDetect?: boolean;
  history?: ChatTurn[];
  context?: {
    userRole?: string;
    marketSummary?: string;
    activeListingsSummary?: string;
  };
}

export type VoiceAction =
  | {
      type: "create_price_alert";
      variety: string;
      state: string;
      targetPricePerKg: number;
      direction: "below" | "above";
    }
  | {
      type: "open_crop_care";
      tab: "scanner" | "organic" | "calendar" | "liquids" | "calculator";
      label?: string;
    }
  | null;

const ALLOWED_VARIETIES = [
  "Alphonso",
  "Kesar",
  "Banganapalli",
  "Dashehari",
  "Langra",
  "Totapuri",
  "Mallika",
  "Himsagar",
  "Chausa",
  "Neelam",
];

const ALLOWED_STATES = [
  "Maharashtra",
  "Gujarat",
  "Andhra Pradesh",
  "Telangana",
  "Karnataka",
  "Uttar Pradesh",
  "Bihar",
  "West Bengal",
  "Tamil Nadu",
  "Kerala",
];

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    reply: {
      type: "string",
      description:
        "Warm, natural spoken reply in the user's language (2 to 4 short sentences, no markdown, bullets, or emojis).",
    },
    action: {
      type: ["object", "null"],
      properties: {
        type: {
          type: "string",
          enum: ["create_price_alert", "open_crop_care"],
        },
        variety: { type: "string" },
        state: { type: "string" },
        targetPricePerKg: { type: "number" },
        direction: { type: "string", enum: ["below", "above"] },
        tab: {
          type: "string",
          enum: ["scanner", "organic", "calendar", "liquids", "calculator"],
        },
        label: { type: "string" },
      },
      required: ["type"],
    },
  },
  required: ["reply", "action"],
} as const;

function sanitizeAction(raw: unknown): VoiceAction {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (obj.type === "create_price_alert") {
    const rawVariety = String(obj.variety ?? "").trim();
    const variety =
      ALLOWED_VARIETIES.find((v) => v.toLowerCase() === rawVariety.toLowerCase()) ??
      (rawVariety || "Alphonso");
    const rawState = String(obj.state ?? "").trim();
    const state =
      ALLOWED_STATES.find((s) => s.toLowerCase() === rawState.toLowerCase()) ??
      (rawState || "Maharashtra");
    const target = Number(obj.targetPricePerKg);
    const direction = obj.direction === "above" ? "above" : "below";
    if (!Number.isFinite(target) || target <= 0 || target > 5000) return null;
    return {
      type: "create_price_alert",
      variety,
      state,
      targetPricePerKg: Math.round(target),
      direction,
    };
  }
  if (obj.type === "open_crop_care") {
    const validTabs = ["scanner", "organic", "calendar", "liquids", "calculator"] as const;
    const tab = validTabs.find((t) => t === obj.tab);
    if (!tab) return null;
    return {
      type: "open_crop_care",
      tab,
      label: typeof obj.label === "string" ? obj.label.slice(0, 60) : undefined,
    };
  }
  return null;
}

export async function POST(req: Request) {
  if (!isGeminiConfigured()) {
    return missingKeyResponse();
  }

  let body: VoiceAssistantBody;
  try {
    body = (await req.json()) as VoiceAssistantBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const message = String(body.message ?? "").trim().slice(0, 1000);
  if (!message) {
    return NextResponse.json({ error: "Please speak or type a question." }, { status: 400 });
  }

  const localeCode = (
    body.locale && body.locale in LOCALE_MAP ? body.locale : "en"
  ) as LocaleCode;
  const localeMeta = LOCALE_MAP[localeCode];
  const autoDetect = Boolean(body.autoDetect);

  const safeHistory = Array.isArray(body.history)
    ? body.history
        .filter(
          (t) =>
            t &&
            (t.role === "user" || t.role === "assistant") &&
            typeof t.content === "string" &&
            t.content.trim().length > 0
        )
        .slice(-6)
        .map((t) => `${t.role === "user" ? "User" : "Assistant"}: ${t.content.trim().slice(0, 500)}`)
        .join("\n")
    : "";

  const userRole = String(body.context?.userRole ?? "visitor").slice(0, 40);
  const marketSummary = String(body.context?.marketSummary ?? "").slice(0, 1200);
  const activeListingsSummary = String(body.context?.activeListingsSummary ?? "").slice(0, 1000);

  const languageRule = autoDetect
    ? `CRITICAL LANGUAGE RULE: Match the exact Indian language or English that the user just spoke/typed (supporting all 22 Eighth Schedule Indian languages + Indian English, including authentic scripts). If ambiguous, reply in ${localeMeta.englishName} (${localeMeta.nativeName}) using ${localeMeta.script} script.`
    : `CRITICAL LANGUAGE RULE: Reply strictly in ${localeMeta.englishName} (${localeMeta.nativeName}) using its authentic ${localeMeta.script} script.`;

  const systemInstruction = [
    "You are Mango Mitr, a warm, natural-sounding Indian multilingual voice assistant for Mango Market.",
    languageRule,
    "NATURAL VOICE CONVERSATION STYLE: Speak as a caring, knowledgeable Indian mandi companion—warm, clear, and respectful. Put 2 to 4 short spoken sentences in the `reply` field with natural pauses and commas. Never use markdown symbols (*, #, bullets, emojis, tables, or numbered lists) because your answer is read aloud directly.",
    "Use culturally warm greetings only when starting a conversation (for example Namaste, Namaskara, Vanakkam, Namaskaram, Sat Sri Akal, Adaab, Johar) and avoid robotic phrasing.",
    "ACCURACY RULE: When quoting mandi prices or catalogue rates from the provided context, mention naturally that they are sample marketplace rates. Never fabricate live government APMC telemetry or binding financial/legal guarantees.",
    "CAPABILITIES: Help with mandi price rises and drops, mango varieties (Alphonso, Kesar, Banganapalli, Dashehari, Langra, Mallika, Totapuri, Himsagar, etc.), grading and carbide-free ripeness tips, cold-chain packing, wholesale bulk quotes, humidity fungal outbreak risks (Anthracnose in warm high humidity >75% / 24-32C, Powdery Mildew in cool humid mornings 55-80% / 18-26C, Bacterial Canker during wind-driven rain), and organic/treatment liquid dosages (Neem oil 3 ml/L, Copper Oxychloride 2.5 ml/L, Panchagavya 30 ml/L, Azoxystrobin 1 ml/L).",
    "ACTION RULES:",
    "1. If the user explicitly asks to set/create/add a mandi price alert (with a target price in rupees per kg), return action={type:'create_price_alert', variety, state, targetPricePerKg, direction:'above'|'below'} using English names for variety and state, and confirm it warmly in `reply`. Always specify a positive number for targetPricePerKg.",
    "2. If the user asks to scan a leaf/fruit photo, view organic recipes, open the seasonal spray calendar, browse treatment liquids, or calculate spray dosage, return action={type:'open_crop_care', tab:'scanner'|'organic'|'calendar'|'liquids'|'calculator', label:'Short button label'}.",
    "3. Otherwise return action=null.",
    userRole ? `Current user role: ${userRole}.` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const contextBlock = [
    marketSummary ? `Current app sample mandi rates:\n${marketSummary}` : "",
    activeListingsSummary ? `Sample active catalogue lots:\n${activeListingsSummary}` : "",
    safeHistory ? `Recent conversation:\n${safeHistory}` : "",
    `User question: ${message}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  try {
    const { ai } = getGeminiClients();

    const { result: interaction, modelUsed } = await runWithModelFallback((model) =>
      ai.interactions.create({
        model,
        store: false,
        system_instruction: systemInstruction,
        input: contextBlock,
        response_format: RESPONSE_SCHEMA,
      })
    );

    const rawText = (interaction.output_text ?? "").trim();
    if (!rawText) {
      return NextResponse.json(
        { error: "Gemini returned an empty reply. Please try again." },
        { status: 502 }
      );
    }

    let reply = rawText;
    let action: VoiceAction = null;

    try {
      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      const parsed = JSON.parse(cleaned) as { reply?: unknown; action?: unknown };
      if (typeof parsed.reply === "string" && parsed.reply.trim()) {
        reply = parsed.reply.trim();
      }
      action = sanitizeAction(parsed.action);
    } catch {
      // Safe fallback: treat output_text directly as the spoken reply
      reply = rawText;
      action = null;
    }

    return NextResponse.json({
      reply,
      action,
      locale: localeCode,
      languageName: localeMeta.englishName,
      nativeName: localeMeta.nativeName,
      dir: localeMeta.dir,
      engineMode: `Gemini (${modelUsed})`,
    });
  } catch (err) {
    return handleGeminiError(err, "voice assistant reply");
  }
}
