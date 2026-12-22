import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export const GEMINI_MODELS = {
  textVision: "gemini-helium",
  textLite: "gemini-3.5-flash-lite",
  transcribe: "gemini-3.5-transcribe",
  tts: "gemini-3.8-flash-lite-tts",
} as const;

const USER_AGENT_HEADER = { "User-Agent": "aistudio-build" };

// Lightweight in-memory TTL cache to prevent repeated calls from burning API quota
interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const textCache = new Map<string, CacheEntry<string>>();
const audioCache = new Map<string, CacheEntry<{ audioBase64: string; mimeType: string }>>();
const MAX_CACHE_ENTRIES = 120;

export function getCachedValue<T>(store: Map<string, CacheEntry<T>>, key: string): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.value;
}

export function setCachedValue<T>(
  store: Map<string, CacheEntry<T>>,
  key: string,
  value: T,
  ttlMs = 30 * 60 * 1000
) {
  if (store.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey !== undefined) store.delete(oldestKey);
  }
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function getTextCacheKey(parts: string[]): string {
  return parts.join("||").slice(0, 1200);
}

export { textCache, audioCache };

let cachedClients: {
  key: string;
  ai: GoogleGenAI;
  audioAi: GoogleGenAI;
} | null = null;

export function getActiveGeminiKey(): {
  key: string;
  source: "CUSTOM_GEMINI_API_KEY" | "GEMINI_API_KEY" | "none";
} {
  const customKey = process.env.CUSTOM_GEMINI_API_KEY?.trim() ?? "";
  if (customKey.length > 0) {
    return { key: customKey, source: "CUSTOM_GEMINI_API_KEY" };
  }
  const defaultKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  if (defaultKey.length > 0) {
    return { key: defaultKey, source: "GEMINI_API_KEY" };
  }
  return { key: "", source: "none" };
}

export function isGeminiConfigured(): boolean {
  return getActiveGeminiKey().key.length > 0;
}

export function getGeminiClients(): { ai: GoogleGenAI; audioAi: GoogleGenAI } {
  const { key } = getActiveGeminiKey();
  if (!key) {
    throw new Error("KEY_MISSING");
  }

  if (cachedClients && cachedClients.key === key) {
    return { ai: cachedClients.ai, audioAi: cachedClients.audioAi };
  }

  const ai = new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: USER_AGENT_HEADER,
      timeout: 18000,
      retryOptions: { attempts: 1 },
    },
  });

  // Audio models (transcription & TTS) require v1beta in SDK 3.x+
  const audioAi = new GoogleGenAI({
    apiKey: key,
    apiVersion: "v1beta",
    httpOptions: {
      headers: USER_AGENT_HEADER,
      timeout: 18000,
      retryOptions: { attempts: 1 },
    },
  });

  cachedClients = { key, ai, audioAi };
  return { ai, audioAi };
}

export function isRateLimitError(err: unknown): boolean {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const extra = err as { body?: unknown; error?: unknown; status?: unknown; statusCode?: unknown };
  const status = typeof extra?.status === "number" ? extra.status : Number(extra?.statusCode ?? 0);
  if (status === 429) return true;
  const combined = `${rawMessage} ${
    typeof extra?.body === "string" ? extra.body : extra?.body ? JSON.stringify(extra.body) : ""
  } ${
    typeof extra?.error === "string" ? extra.error : extra?.error ? JSON.stringify(extra.error) : ""
  }`.toLowerCase();
  return (
    combined.includes("429") ||
    combined.includes("resource_exhausted") ||
    combined.includes("quota") ||
    combined.includes("rate limit")
  );
}

export function isTimeoutError(err: unknown): boolean {
  const rawMessage = err instanceof Error ? err.message : String(err);
  return rawMessage.toLowerCase().includes("model_timeout") || rawMessage.toLowerCase().includes("timed out");
}

// Circuit breaker: temporarily skip models that recently returned 429 or stalled on internal retries
const modelCooldownUntil = new Map<string, number>();

export function isModelCoolingDown(model: string): boolean {
  return (modelCooldownUntil.get(model) ?? 0) > Date.now();
}

function withHardTimeout<T>(promise: Promise<T>, timeoutMs: number, model: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`MODEL_TIMEOUT:${model}:${timeoutMs}ms`));
    }, timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

/**
 * Runs a Gemini text/vision request across ordered fallback models with a hard
 * per-attempt timeout and a short cooldown circuit breaker for models that hit
 * HTTP 429 or stall on SDK internal retries.
 */
export async function runWithModelFallback<T>(
  runner: (model: string) => Promise<T>,
  models: readonly string[] = [GEMINI_MODELS.textVision, GEMINI_MODELS.textLite],
  options: { timeoutMs?: number; cooldown429Ms?: number; cooldownTimeoutMs?: number } = {}
): Promise<{ result: T; modelUsed: string }> {
  const timeoutMs = options.timeoutMs ?? 12000;
  const cooldown429Ms = options.cooldown429Ms ?? 2 * 60 * 1000;
  const cooldownTimeoutMs = options.cooldownTimeoutMs ?? 60 * 1000;

  const now = Date.now();
  const readyModels = models.filter((m) => (modelCooldownUntil.get(m) ?? 0) <= now);
  const orderedModels = readyModels.length > 0 ? readyModels : models;

  let lastErr: unknown;
  for (let i = 0; i < orderedModels.length; i += 1) {
    const model = orderedModels[i];
    try {
      const result = await withHardTimeout(runner(model), timeoutMs, model);
      return { result, modelUsed: model };
    } catch (err) {
      lastErr = err;
      const rateLimited = isRateLimitError(err);
      const timedOut = isTimeoutError(err);
      if (rateLimited) {
        modelCooldownUntil.set(model, Date.now() + cooldown429Ms);
      } else if (timedOut) {
        modelCooldownUntil.set(model, Date.now() + cooldownTimeoutMs);
      }
      const canFallback = i < orderedModels.length - 1 && (rateLimited || timedOut);
      if (!canFallback) {
        throw err;
      }
    }
  }
  throw lastErr;
}

export function missingKeyResponse() {
  return NextResponse.json(
    {
      error:
        "Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets to enable live Gemini Vision, text, transcription, and voice responses.",
      code: "KEY_MISSING",
    },
    { status: 503 }
  );
}

export function handleGeminiError(err: unknown, fallbackLabel: string) {
  const rawMessage = err instanceof Error ? err.message : String(err);

  if (rawMessage === "KEY_MISSING") {
    return missingKeyResponse();
  }

  const extra = err as { body?: unknown; error?: unknown; status?: unknown; statusCode?: unknown };
  const bodyText =
    typeof extra?.body === "string"
      ? extra.body
      : extra?.body
      ? JSON.stringify(extra.body)
      : "";
  const errObjText =
    typeof extra?.error === "string"
      ? extra.error
      : extra?.error
      ? JSON.stringify(extra.error)
      : "";
  const combined = `${rawMessage} ${bodyText} ${errObjText}`;
  const lower = combined.toLowerCase();

  const statusMatch = combined.match(/\b(400|401|403|404|429|500|502|503)\b/);
  const numericStatus =
    typeof extra?.status === "number"
      ? extra.status
      : typeof extra?.statusCode === "number"
      ? extra.statusCode
      : statusMatch
      ? Number(statusMatch[1])
      : 502;

  if (
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    numericStatus === 401
  ) {
    return NextResponse.json(
      {
        error:
          "The configured GEMINI_API_KEY is not valid. Please check or replace it in Settings > Secrets.",
        code: "KEY_INVALID",
      },
      { status: 400 }
    );
  }

  if (numericStatus === 403 || lower.includes("permission_denied")) {
    return NextResponse.json(
      {
        error:
          "Gemini API access was denied for this key. Please check key permissions in Settings > Secrets.",
        code: "ACCESS_DENIED",
      },
      { status: 403 }
    );
  }

  if (numericStatus === 429 || lower.includes("resource_exhausted") || lower.includes("quota")) {
    return NextResponse.json(
      {
        error:
          "Gemini API quota limit was reached on the current API key. Wait a minute or switch to a key with higher quota in Settings > Secrets.",
        code: "RATE_LIMITED",
      },
      { status: 429 }
    );
  }

  if (numericStatus === 404 || lower.includes("not_found")) {
    return NextResponse.json(
      {
        error: `Requested Gemini model endpoint was not found while handling ${fallbackLabel}.`,
        code: "MODEL_NOT_FOUND",
      },
      { status: 404 }
    );
  }

  return NextResponse.json(
    {
      error: `Unable to complete ${fallbackLabel} right now. Please try again in a moment.`,
      code: "UPSTREAM_ERROR",
    },
    { status: 502 }
  );
}

export function extractJsonObject<T>(rawText: string): T | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}
