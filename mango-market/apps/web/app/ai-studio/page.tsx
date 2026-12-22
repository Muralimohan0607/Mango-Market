"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Brain,
  Check,
  CheckCircle2,
  Copy,
  ImageUp,
  Loader2,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { LOCALE_MAP, SUPPORTED_LOCALES, type LocaleCode } from "@/lib/i18n/locales";
import { INDIAN_STATES, MANGO_VARIETIES } from "@/lib/demo-data";
import { Badge } from "@/components/ui/Badge";
import { MangoVoiceAssistant } from "@/components/ai/MangoVoiceAssistant";
import { formatINR } from "@/lib/utils";

interface ImageAssessmentResult {
  filename: string;
  engineMode: string;
  predictedGrade: string;
  predictedRipeness: string;
  confidencePct: number;
  yellowRatio: number;
  greenRatio: number;
  defects?: string[];
  summary?: string;
  disclaimer: string;
  isLocalCheck?: boolean;
}

interface AiStatusResponse {
  geminiConfigured: boolean;
  models: {
    textVision: string;
    transcribe: string;
    tts: string;
  };
}

export default function AIStudioPage() {
  const { listings, orders, bids, marketPrices, pushToast } = useStore();
  const { locale: appLocale } = useI18n();
  const fileRef = useRef<HTMLInputElement>(null);

  const [aiStatus, setAiStatus] = useState<AiStatusResponse | null>(null);

  // Image quality assessment state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [assessing, setAssessing] = useState(false);
  const [assessError, setAssessError] = useState<string | null>(null);
  const [assessment, setAssessment] = useState<ImageAssessmentResult | null>(null);

  // Description generator state
  const [variety, setVariety] = useState<string>(MANGO_VARIETIES[0]);
  const [state, setState] = useState<string>(INDIAN_STATES[0]);
  const [district, setDistrict] = useState("Ratnagiri");
  const [grade, setGrade] = useState("Export A+");
  const [packaging, setPackaging] = useState("10 kg ventilated export carton");
  const [tone, setTone] = useState<"professional" | "retail" | "export">("export");
  const [descLocale, setDescLocale] = useState<LocaleCode>(appLocale);
  const [isOrganic, setIsOrganic] = useState(false);
  const [giTagged, setGiTagged] = useState(true);
  const [generatingDesc, setGeneratingDesc] = useState(false);
  const [descError, setDescError] = useState<string | null>(null);
  const [generatedDesc, setGeneratedDesc] = useState("");
  const [descEngine, setDescEngine] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Smart recommendations
  const [anchorId, setAnchorId] = useState(listings[0]?.id ?? "");

  useEffect(() => {
    setDescLocale(appLocale);
  }, [appLocale]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/ai/status")
      .then((r) => r.json())
      .then((data: AiStatusResponse) => {
        if (!cancelled) setAiStatus(data);
      })
      .catch(() => {
        if (!cancelled) {
          setAiStatus({
            geminiConfigured: false,
            models: {
              textVision: "gemini-helium",
              transcribe: "gemini-3.5-transcribe",
              tts: "gemini-3.8-flash-lite-tts",
            },
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const recommendations = useMemo(() => {
    const target = listings.find((l) => l.id === anchorId);
    return listings
      .filter((l) => l.status === "active" && l.id !== anchorId)
      .map((l) => {
        let score = 0;
        const reasons: string[] = [];
        if (target) {
          if (l.variety === target.variety) {
            score += 4;
            reasons.push("Same variety");
          }
          if (l.state === target.state) {
            score += 2;
            reasons.push("Same region");
          }
          if (l.grade === target.grade) {
            score += 1.5;
            reasons.push("Matching grade");
          }
          if (Math.abs(l.pricePerKg - target.pricePerKg) <= 75) {
            score += 1.5;
            reasons.push("Similar price");
          }
        }
        return { listing: l, score, reasons: reasons.length ? reasons : ["Top rated lot"] };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [listings, anchorId]);

  const demandChart = useMemo(() => {
    const map = new Map<string, { variety: string; orderedKg: number; bidKg: number; projectedKg: number }>();
    for (const o of orders) {
      if (o.status === "cancelled") continue;
      for (const i of o.items) {
        const cur = map.get(i.variety) ?? { variety: i.variety, orderedKg: 0, bidKg: 0, projectedKg: 0 };
        cur.orderedKg += i.quantityKg;
        map.set(i.variety, cur);
      }
    }
    for (const b of bids) {
      const cur = map.get(b.variety) ?? { variety: b.variety, orderedKg: 0, bidKg: 0, projectedKg: 0 };
      cur.bidKg += b.quantityKg;
      map.set(b.variety, cur);
    }
    return Array.from(map.values()).map((r) => ({
      ...r,
      projectedKg: Math.round(r.orderedKg * 1.15 + r.bidKg * 0.4),
    }));
  }, [orders, bids]);

  const priceTrendData = useMemo(
    () =>
      marketPrices.map((mp) => ({
        name: mp.variety,
        Previous: Math.round(mp.previousModalPerQuintal / 100),
        Current: Math.round(mp.modalPricePerQuintal / 100),
      })),
    [marketPrices]
  );

  async function runGeminiImageAssessment(file: File) {
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setAssessing(true);
    setAssessError(null);
    setAssessment(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/ai/assess-image", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as ImageAssessmentResult & { error?: string; code?: string };

      if (!res.ok) {
        if (data.code === "KEY_MISSING" || data.code === "KEY_INVALID") {
          setAiStatus((prev) =>
            prev
              ? { ...prev, geminiConfigured: false }
              : {
                  geminiConfigured: false,
                  models: {
                    textVision: "gemini-helium",
                    transcribe: "gemini-3.5-transcribe",
                    tts: "gemini-3.8-flash-lite-tts",
                  },
                }
          );
        }
        setAssessError(data.error || "Unable to analyze the image right now.");
        return;
      }

      setAiStatus((prev) =>
        prev ? { ...prev, geminiConfigured: true } : prev
      );
      setAssessment(data);
      pushToast({ title: "Mango photo analyzed with Gemini Vision", variant: "success" });
    } catch {
      setAssessError("Network error contacting the Gemini image assessment route.");
    } finally {
      setAssessing(false);
    }
  }

  async function runLocalPeelColorCheck(file: File) {
    setAssessing(true);
    setAssessError(null);
    try {
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Could not read image"));
        img.src = objUrl;
      });
      const canvas = document.createElement("canvas");
      canvas.width = 120;
      canvas.height = 120;
      const ctx = canvas.getContext("2d");
      let yellow = 0;
      let green = 0;
      if (ctx) {
        ctx.drawImage(img, 0, 0, 120, 120);
        const data = ctx.getImageData(0, 0, 120, 120).data;
        const total = data.length / 4;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          if (r > 165 && g > 135 && b < 115) yellow += 1;
          else if (g > r + 10 && g > b + 15) green += 1;
        }
        yellow = yellow / total;
        green = green / total;
      }
      URL.revokeObjectURL(objUrl);

      setAssessment({
        filename: file.name,
        engineMode: "Local browser peel-color check (non-AI pixel ratio)",
        predictedGrade:
          yellow >= 0.32 || green >= 0.25 ? "Manual Grading Recommended" : "Inspect Surface Closely",
        predictedRipeness:
          yellow >= 0.32
            ? "Mostly Golden / Yellow tones"
            : green >= 0.25
            ? "Mostly Green / Unripe tones"
            : "Mixed peel tones",
        confidencePct: Math.min(68, Math.round(42 + Math.max(yellow, green) * 35)),
        yellowRatio: Math.round(yellow * 100),
        greenRatio: Math.round(green * 100),
        isLocalCheck: true,
        disclaimer:
          "This is a simple local browser RGB color count (not AI defect detection). Add GEMINI_API_KEY in Settings > Secrets for Gemini Vision inspection.",
      });
    } catch {
      setAssessError("Could not read the selected image in the browser.");
    } finally {
      setAssessing(false);
    }
  }

  async function handleGenerateDescription(e: React.FormEvent) {
    e.preventDefault();
    setGeneratingDesc(true);
    setDescError(null);
    setGeneratedDesc("");
    setDescEngine(null);

    try {
      const res = await fetch("/api/ai/generate-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variety,
          state,
          district,
          grade,
          packaging,
          isOrganic,
          giTagged,
          tone,
          locale: descLocale,
        }),
      });
      const data = (await res.json()) as {
        description?: string;
        engineMode?: string;
        error?: string;
        code?: string;
      };

      if (!res.ok || !data.description) {
        if (data.code === "KEY_MISSING" || data.code === "KEY_INVALID") {
          setAiStatus((prev) =>
            prev ? { ...prev, geminiConfigured: false } : prev
          );
        }
        setDescError(data.error || "Unable to generate a listing description right now.");
        return;
      }

      setAiStatus((prev) =>
        prev ? { ...prev, geminiConfigured: true } : prev
      );
      setGeneratedDesc(data.description);
      setDescEngine(data.engineMode ?? "Gemini");
      pushToast({
        title: `Description generated in ${LOCALE_MAP[descLocale].englishName}`,
        variant: "success",
      });
    } catch {
      setDescError("Network error contacting the description generator route.");
    } finally {
      setGeneratingDesc(false);
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(generatedDesc);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const descLocaleMeta = LOCALE_MAP[descLocale] ?? LOCALE_MAP.en;

  return (
    <div className="container-app py-8 sm:py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-mango-200/80 pb-6 md:flex-row md:items-end">
        <div>
          <Badge tone="yellow" className="mb-2">
            <Sparkles className="h-3 w-3" /> Gemini AI &amp; 23-Language Voice Assistant
          </Badge>
          <h1 className="text-3xl font-extrabold text-orchard-900 sm:text-4xl">AI Mango Studio</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-orchard-900/65">
            Speak with Mango Mitr in all 22 Eighth Schedule Indian languages + English, assess mango
            photos with Gemini Vision, generate multilingual listings, and analyze mandi trends.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/crop-care#scanner" className="btn-primary text-xs whitespace-nowrap">
            <ImageUp className="h-4 w-4" />
            AI Leaf &amp; Disease Scanner
          </Link>
          <Link href="/tools" className="btn-secondary text-xs whitespace-nowrap">
            <TrendingUp className="h-4 w-4" />
            Profit Calculator
          </Link>
        </div>
      </div>

      {/* Live Server-Side Gemini Status Banner */}
      {aiStatus && (
        <div
          className={`mt-5 flex items-start gap-3 rounded-2xl border p-4 text-xs ${
            aiStatus.geminiConfigured
              ? "border-orchard-200 bg-orchard-50 text-orchard-900"
              : "border-mango-300 bg-mango-50 text-mango-900"
          }`}
        >
          {aiStatus.geminiConfigured ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orchard-700" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-mango-700" />
          )}
          <p className="leading-relaxed">
            {aiStatus.geminiConfigured ? (
              <>
                <strong>Gemini AI connected on server:</strong> Using{" "}
                <code>{aiStatus.models.textVision}</code> for vision &amp; multilingual chat,{" "}
                <code>{aiStatus.models.transcribe}</code> for 23-language voice transcription, and{" "}
                <code>{aiStatus.models.tts}</code> for natural voice replies.
              </>
            ) : (
              <>
                <strong>Gemini server routes ready:</strong> The old unconfigured{" "}
                <code>VISION_API_KEY</code> / <code>LLM_API_KEY</code> setup has been replaced with
                built-in Gemini server routes. Add <code>GEMINI_API_KEY</code> in{" "}
                <strong>Settings &gt; Secrets</strong> to activate live Gemini Vision, 23-language
                transcription, listing generation, and natural TTS playback.
              </>
            )}
          </p>
        </div>
      )}

      {/* Featured 23-Language Indian AI Voice Assistant */}
      <section className="mt-6">
        <MangoVoiceAssistant
          embedded
          geminiConfigured={aiStatus?.geminiConfigured ?? null}
          onSelectLocale={(code) => setDescLocale(code)}
        />
      </section>

      {/* Row 1: Image Assessment + Description Generator */}
      <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-2">
        {/* Image Assessment */}
        <section className="card p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-orchard-900">
            <ImageUp className="h-5 w-5 text-mango-600" />
            Mango Quality Image Assessment
          </h2>
          <p className="mt-1 text-xs text-orchard-900/60">
            Upload a mango photo for Gemini Vision grade, ripeness, peel color ratio, and defect
            inspection (JPEG/PNG/WebP).
          </p>

          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void runGeminiImageAssessment(f);
            }}
          />

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={assessing}
            className="mt-4 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-mango-300 bg-mango-50/50 px-4 py-8 text-center transition hover:border-mango-500 hover:bg-mango-50 disabled:opacity-60"
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Uploaded mango"
                className="mb-3 h-40 rounded-xl object-cover shadow-soft"
              />
            ) : (
              <ImageUp className="mb-2 h-8 w-8 text-mango-600" />
            )}
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-orchard-900">
              {assessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-mango-600" /> Inspecting mango
                  photo…
                </>
              ) : (
                "Click to upload a mango photo"
              )}
            </span>
            <span className="mt-0.5 text-xs text-orchard-900/55">Max 8 MB · JPG, PNG, WebP</span>
          </button>

          {assessError && (
            <div className="mt-4 space-y-2 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <p className="leading-relaxed">{assessError}</p>
              </div>
              {selectedFile && (
                <button
                  type="button"
                  onClick={() => void runLocalPeelColorCheck(selectedFile)}
                  className="btn-secondary px-3 py-1.5 text-[11px]"
                >
                  Run Local Peel-Color Check (non-AI)
                </button>
              )}
            </div>
          )}

          {assessment && (
            <div className="mt-5 rounded-2xl border border-mango-200 bg-mango-50/50 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-orchard-900">{assessment.predictedGrade}</span>
                <Badge tone={assessment.isLocalCheck ? "yellow" : "green"}>
                  Confidence: {assessment.confidencePct}%
                  {assessment.isLocalCheck ? " (color check)" : ""}
                </Badge>
              </div>
              <p className="mt-1 font-semibold text-orchard-800">{assessment.predictedRipeness}</p>

              {assessment.summary && (
                <p className="mt-2 leading-relaxed text-orchard-900/80">{assessment.summary}</p>
              )}

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <p className="mb-1 text-[11px] text-orchard-900/60">
                    Golden / Yellow peel: <strong>{assessment.yellowRatio}%</strong>
                  </p>
                  <div className="h-2 overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full bg-mango-400"
                      style={{ width: `${Math.min(100, assessment.yellowRatio)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <p className="mb-1 text-[11px] text-orchard-900/60">
                    Green peel: <strong>{assessment.greenRatio}%</strong>
                  </p>
                  <div className="h-2 overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full bg-orchard-600"
                      style={{ width: `${Math.min(100, assessment.greenRatio)}%` }}
                    />
                  </div>
                </div>
              </div>

              {assessment.defects && assessment.defects.length > 0 && (
                <div className="mt-3">
                  <p className="mb-1 text-[11px] font-semibold text-orchard-900/75">
                    Observed notes:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {assessment.defects.map((defect) => (
                      <Badge key={defect} tone="yellow">
                        {defect}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <p className="mt-3 text-[11px] text-orchard-900/60">
                <strong>{assessment.engineMode}:</strong> {assessment.disclaimer}
              </p>
            </div>
          )}
        </section>

        {/* Multilingual Description Generator */}
        <section className="card p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-orchard-900">
            <Brain className="h-5 w-5 text-mango-600" />
            AI Listing Description Generator
          </h2>
          <p className="mt-1 text-xs text-orchard-900/60">
            Generate polished mango listings via Gemini in any of the 23 supported languages.
          </p>

          <form onSubmit={handleGenerateDescription} className="mt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Variety</label>
                <select value={variety} onChange={(e) => setVariety(e.target.value)} className="input">
                  {MANGO_VARIETIES.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Grade</label>
                <select value={grade} onChange={(e) => setGrade(e.target.value)} className="input">
                  <option>Export A+</option>
                  <option>Grade A</option>
                  <option>Grade B</option>
                  <option>Processing</option>
                </select>
              </div>
              <div>
                <label className="label">State</label>
                <select value={state} onChange={(e) => setState(e.target.value)} className="input">
                  {INDIAN_STATES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">District</label>
                <input
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Packaging</label>
                <input
                  value={packaging}
                  onChange={(e) => setPackaging(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Tone</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value as typeof tone)}
                  className="input"
                >
                  <option value="professional">Professional B2B</option>
                  <option value="retail">Retail / Consumer</option>
                  <option value="export">Export Compliance</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Output Language (23 Indian Languages + English)</label>
              <select
                value={descLocale}
                onChange={(e) => setDescLocale(e.target.value as LocaleCode)}
                className="input"
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <option key={loc.code} value={loc.code}>
                    {loc.nativeName} — {loc.englishName}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-5 pt-1 text-xs font-medium text-orchard-900">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={giTagged}
                  onChange={(e) => setGiTagged(e.target.checked)}
                  className="h-4 w-4 accent-orchard-700"
                />
                GI Tagged
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isOrganic}
                  onChange={(e) => setIsOrganic(e.target.checked)}
                  className="h-4 w-4 accent-orchard-700"
                />
                Organic Certified
              </label>
            </div>

            <button type="submit" disabled={generatingDesc} className="btn-primary w-full">
              {generatingDesc ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Generating in{" "}
                  {descLocaleMeta.englishName}…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Generate Description
                </>
              )}
            </button>
          </form>

          {descError && (
            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <p className="leading-relaxed">{descError}</p>
            </div>
          )}

          {generatedDesc && (
            <div className="mt-4 rounded-xl border border-mango-200 bg-mango-50/50 p-4">
              <p
                dir={descLocaleMeta.dir}
                className="text-sm leading-relaxed text-orchard-900"
              >
                {generatedDesc}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied!" : "Copy text"}
                </button>
                {descEngine && (
                  <span className="text-[11px] font-medium text-orchard-900/55">
                    {descEngine}
                  </span>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Row 2: Demand Prediction & Price Trend Analysis */}
      <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-2">
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-orchard-900">Demand Projection (kg)</h2>
              <p className="text-xs text-orchard-900/55">
                Calculated from active orders &amp; bids (statistical formula)
              </p>
            </div>
            <Badge tone="green">Live State</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demandChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2ece6" />
                <XAxis dataKey="variety" tick={{ fontSize: 11, fill: "#165034" }} />
                <YAxis tick={{ fontSize: 11, fill: "#165034" }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="orderedKg" name="Ordered (kg)" fill="#176b43" radius={[6, 6, 0, 0]} />
                <Bar dataKey="bidKg" name="Bid Demand (kg)" fill="#eab308" radius={[6, 6, 0, 0]} />
                <Bar
                  dataKey="projectedKg"
                  name="7d Projected (kg)"
                  fill="#4ade80"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-1.5 text-base font-bold text-orchard-900">
                <TrendingUp className="h-4 w-4 text-orchard-600" />
                Price Trend Analysis (₹/kg)
              </h2>
              <p className="text-xs text-orchard-900/55">Previous vs. current demo mandi modal</p>
            </div>
            <Badge tone="yellow">Demo Sample</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={priceTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2ece6" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#165034" }} />
                <YAxis tick={{ fontSize: 11, fill: "#165034" }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="Previous"
                  stroke="#94a3b8"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="Current"
                  stroke="#176b43"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 3: Smart Recommendations */}
      <section className="mt-8 card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-orchard-900">Smart Product Recommendations</h2>
            <p className="text-xs text-orchard-900/60">
              Content-similarity scoring by variety, origin state, grade, and price band.
            </p>
          </div>
          <select
            value={anchorId}
            onChange={(e) => setAnchorId(e.target.value)}
            className="input w-auto max-w-xs text-xs"
          >
            {listings.map((l) => (
              <option key={l.id} value={l.id}>
                Similar to: {l.variety} ({l.district})
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          {recommendations.map(({ listing, reasons }) => (
            <Link
              key={listing.id}
              href={`/listings/${listing.id}`}
              className="group overflow-hidden rounded-2xl border border-mango-100 bg-mango-50/30 p-3 transition hover:border-mango-300 hover:bg-white"
            >
              <img
                src={listing.images[0]}
                alt={listing.title}
                className="aspect-[4/3] w-full rounded-xl object-cover"
              />
              <h3 className="mt-3 line-clamp-1 text-sm font-bold text-orchard-900 group-hover:text-orchard-700">
                {listing.title}
              </h3>
              <p className="mt-0.5 text-xs font-extrabold text-orchard-800">
                {formatINR(listing.pricePerKg)}/kg · {listing.grade}
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {reasons.map((r) => (
                  <Badge key={r} tone="yellow">
                    {r}
                  </Badge>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
