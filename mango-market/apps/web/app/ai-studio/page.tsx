"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Brain,
  Check,
  Copy,
  ImageUp,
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
import { INDIAN_STATES, MANGO_VARIETIES } from "@/lib/demo-data";
import { getApiBaseUrl, mangoApi } from "@/lib/api-client";
import { Badge } from "@/components/ui/Badge";
import { formatINR } from "@/lib/utils";

interface ImageAssessmentResult {
  filename: string;
  engineMode: string;
  predictedGrade: string;
  predictedRipeness: string;
  confidencePct: number;
  yellowRatio: number;
  greenRatio: number;
  disclaimer: string;
}

export default function AIStudioPage() {
  const { listings, orders, bids, marketPrices, pushToast } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);

  // Image quality assessment state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [assessing, setAssessing] = useState(false);
  const [assessment, setAssessment] = useState<ImageAssessmentResult | null>(null);

  // Description generator state
  const [variety, setVariety] = useState<string>(MANGO_VARIETIES[0]);
  const [state, setState] = useState<string>(INDIAN_STATES[0]);
  const [district, setDistrict] = useState("Ratnagiri");
  const [grade, setGrade] = useState("Export A+");
  const [packaging, setPackaging] = useState("10 kg ventilated export carton");
  const [tone, setTone] = useState<"professional" | "retail" | "export">("export");
  const [isOrganic, setIsOrganic] = useState(false);
  const [giTagged, setGiTagged] = useState(true);
  const [generatedDesc, setGeneratedDesc] = useState("");
  const [copied, setCopied] = useState(false);

  // Smart recommendations
  const [anchorId, setAnchorId] = useState(listings[0]?.id ?? "");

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

  // Demand prediction chart (derived from actual orders & bids in state!)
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

  // Price trend chart (from sample mandi records)
  const priceTrendData = useMemo(
    () =>
      marketPrices.map((mp) => ({
        name: mp.variety,
        Previous: Math.round(mp.previousModalPerQuintal / 100),
        Current: Math.round(mp.modalPricePerQuintal / 100),
      })),
    [marketPrices]
  );

  async function analyzeImageFile(file: File) {
    setPreviewUrl(URL.createObjectURL(file));
    setAssessing(true);

    try {
      // If FastAPI is configured, try server-side assessment first
      if (getApiBaseUrl()) {
        try {
          const res = await mangoApi.aiAssessImage(file);
          const m = (res.color_metrics ?? {}) as Record<string, number>;
          setAssessment({
            filename: res.filename,
            engineMode: res.engine_mode,
            predictedGrade: res.predicted_grade ?? "Needs Review",
            predictedRipeness: res.predicted_ripeness ?? "Indeterminate",
            confidencePct: Math.round(Number(res.confidence ?? 0.5) * 100),
            yellowRatio: Math.round((m.yellow_golden_ratio ?? 0.35) * 100),
            greenRatio: Math.round((m.green_ratio ?? 0.25) * 100),
            disclaimer: res.disclaimer,
          });
          setAssessing(false);
          return;
        } catch {
          // Fall back cleanly to local browser pixel heuristic
        }
      }

      // Real client-side Canvas RGB color analysis heuristic (no external API needed)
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

      const predictedRipeness =
        yellow >= 0.32
          ? "Ripe / Golden Stage (pixel heuristic)"
          : green >= 0.25
          ? "Raw / Shipping Stage (pixel heuristic)"
          : "Semi-Ripe / Mixed Peel (pixel heuristic)";
      const predictedGrade =
        yellow >= 0.32 || green >= 0.25 ? "Grade A (visual hint)" : "Grade B / Inspect Manually";
      setAssessment({
        filename: file.name,
        engineMode: "local_browser_pixel_heuristic (VISION_API_KEY not configured)",
        predictedGrade,
        predictedRipeness,
        confidencePct: Math.min(72, Math.round(45 + Math.max(yellow, green) * 40)),
        yellowRatio: Math.round(yellow * 100),
        greenRatio: Math.round(green * 100),
        disclaimer:
          "Advisory hint only — connect VISION_API_KEY in FastAPI .env for ML defect detection. Human inspection determines commercial grade.",
      });
      pushToast({ title: "Image analysed (advisory heuristic)", variant: "success" });
    } catch {
      pushToast({ title: "Could not read uploaded image", variant: "error" });
    } finally {
      setAssessing(false);
    }
  }

  async function handleGenerateDescription(e: React.FormEvent) {
    e.preventDefault();
    if (getApiBaseUrl()) {
      try {
        const res = await mangoApi.aiGenerateDescription({
          variety,
          state,
          district,
          grade,
          packaging,
          is_organic: isOrganic,
          gi_tagged: giTagged,
          tone,
        });
        setGeneratedDesc(res.description);
        pushToast({ title: "Description generated via FastAPI", variant: "success" });
        return;
      } catch {
        // Fallback below
      }
    }
    const tags = [giTagged ? "GI-tagged" : "", isOrganic ? "organic-certified" : ""]
      .filter(Boolean)
      .join(", ");
    const tagText = tags ? ` (${tags})` : " (naturally ripened, carbide-free)";
    const text =
      tone === "export"
        ? `Premium ${grade} ${variety} mangoes harvested in ${district}, ${state}${tagText}. Packed in ${packaging} for cold-chain air/sea export dispatch. Subject to phytosanitary and destination-country compliance verification.`
        : tone === "retail"
        ? `Farm-fresh ${variety} mangoes direct from ${district}, ${state}${tagText}! Hand-graded ${grade} sweetness delivered safely in ${packaging}.`
        : `Verified ${grade} ${variety} lot from ${district}, ${state}${tagText}. Dispatched directly from grower packhouse in ${packaging} with transparent availability.`;
    setGeneratedDesc(text);
    pushToast({ title: "Description generated (local template)", variant: "success" });
  }

  function handleCopy() {
    navigator.clipboard.writeText(generatedDesc);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="container-app py-8 sm:py-10">
      <div className="border-b border-orchard-200/70 pb-6">
        <Badge tone="yellow" className="mb-2">
          <Sparkles className="h-3 w-3" /> Advisory AI & Statistical Analytics
        </Badge>
        <h1 className="text-3xl font-extrabold text-orchard-900 sm:text-4xl">AI Mango Studio</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-orchard-900/65">
          Upload mango photos for pixel-level ripeness hints, generate marketplace descriptions,
          discover similar lots, and inspect demand & price trends.
        </p>
      </div>

      {/* External API transparency notice */}
      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-mango-300 bg-mango-50 p-4 text-xs text-mango-900">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-mango-700" />
        <p>
          <strong>External credentials status:</strong> Hosted Vision/LLM APIs (
          <code>VISION_API_KEY</code>, <code>LLM_API_KEY</code>) are{" "}
          <strong>not configured</strong>. Image assessment uses real local RGB pixel heuristics and
          forecasts use SQL/statistical projections — human inspection always determines commercial
          grade.
        </p>
      </div>

      {/* Row 1: Image Assessment + Description Generator */}
      <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-2">
        {/* Image Assessment */}
        <section className="card p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-orchard-900">
            <ImageUp className="h-5 w-5 text-orchard-600" />
            Mango Quality Image Assessment
          </h2>
          <p className="mt-1 text-xs text-orchard-900/60">
            Measures golden-yellow vs. green peel pixel ratios (JPEG/PNG/WebP).
          </p>

          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) analyzeImageFile(f);
            }}
          />

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-4 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-orchard-300 bg-orchard-50/50 px-4 py-8 text-center transition hover:border-orchard-600 hover:bg-orchard-50"
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Uploaded mango"
                className="mb-3 h-40 rounded-xl object-cover shadow-soft"
              />
            ) : (
              <ImageUp className="mb-2 h-8 w-8 text-orchard-600" />
            )}
            <span className="text-sm font-bold text-orchard-800">
              {assessing ? "Analysing image pixels…" : "Click to upload a mango photo"}
            </span>
            <span className="mt-0.5 text-xs text-orchard-900/55">Max 8 MB · JPG, PNG, WebP</span>
          </button>

          {assessment && (
            <div className="mt-5 rounded-2xl border border-orchard-200 bg-orchard-50/60 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-orchard-900">{assessment.predictedGrade}</span>
                <Badge tone="yellow">Confidence: {assessment.confidencePct}% (heuristic)</Badge>
              </div>
              <p className="mt-1 font-semibold text-orchard-800">{assessment.predictedRipeness}</p>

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
              <p className="mt-3 text-[11px] text-orchard-900/60">{assessment.disclaimer}</p>
            </div>
          )}
        </section>

        {/* Description Generator */}
        <section className="card p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-orchard-900">
            <Brain className="h-5 w-5 text-mango-600" />
            AI Listing Description Generator
          </h2>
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

            <button type="submit" className="btn-primary w-full">
              <Sparkles className="h-4 w-4" /> Generate Description
            </button>
          </form>

          {generatedDesc && (
            <div className="mt-4 rounded-xl border border-orchard-200 bg-orchard-50/50 p-4">
              <p className="text-sm leading-relaxed text-orchard-900">{generatedDesc}</p>
              <button
                type="button"
                onClick={handleCopy}
                className="btn-secondary mt-3 px-3 py-1.5 text-xs"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied!" : "Copy text"}
              </button>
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
                Calculated from active orders & bids (statistical formula)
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
              className="group overflow-hidden rounded-2xl border border-orchard-100 bg-orchard-50/40 p-3 transition hover:border-orchard-300 hover:bg-white"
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
