"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  ImageUp,
  Leaf,
  Loader2,
  RotateCcw,
  ShoppingCart,
} from "lucide-react";
import { MANGO_DISEASES } from "@/lib/crop-care-data";
import { ReadInLanguageBar } from "@/components/ui/ReadInLanguageBar";
import { useI18n } from "@/lib/i18n";
import { getFeaturesHubPack } from "@/lib/i18n/features-hub";
import { useStore } from "@/lib/store";
import { cn, formatINR } from "@/lib/utils";

interface DiagnosisResult {
  filename: string;
  engineMode: string;
  isMangoPlant: boolean;
  isHealthy: boolean;
  matchedDiseaseId: string;
  diseaseName: string;
  scientificName: string;
  plantPart: string;
  severity: "Healthy" | "Low" | "Moderate" | "High";
  confidencePct: number;
  visibleSymptoms: string[];
  immediateActions: string[];
  organicAdvice: string;
  recommendedLiquidIds: string[];
  disclaimer: string;
}

export function DiseasePhotoScanner({
  onOpenDiseaseGuide,
}: {
  onOpenDiseaseGuide?: (diseaseId: string) => void;
}) {
  const { treatmentLiquids, treatmentCart, addTreatmentToCart } = useStore();
  const { locale, meta } = useI18n();
  const pack = getFeaturesHubPack(locale);
  const isKn = locale === "kn";
  const fileRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnosisResult | null>(null);

  const getCartQty = (id: string) =>
    treatmentCart.find((c) => c.productId === id)?.quantity ?? 0;

  const handleFileChange = (picked: File | null) => {
    setError(null);
    setResult(null);
    if (!picked) {
      setFile(null);
      setPreviewUrl(null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(picked.type)) {
      setError("Please choose a JPEG, PNG, or WebP photo.");
      return;
    }
    if (picked.size > 8 * 1024 * 1024) {
      setError("Photo must be under 8 MB.");
      return;
    }
    setFile(picked);
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(picked);
  };

  const runDiagnosis = async () => {
    if (!file || scanning) return;
    setScanning(true);
    setError(null);
    setResult(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("locale", locale);
      const res = await fetch("/api/ai/diagnose-disease", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as DiagnosisResult & { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not analyze this photo right now.");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error reaching the disease scanner. Please try again.");
    } finally {
      setScanning(false);
    }
  };

  const matchedDisease = result?.matchedDiseaseId
    ? MANGO_DISEASES.find((d) => d.id === result.matchedDiseaseId)
    : undefined;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Photo Uploader */}
      <div className="card space-y-4 p-6 lg:col-span-5">
        <div dir={meta.dir}>
          <h2 className="font-display text-2xl font-extrabold text-orchard-950">
            {pack.features.scanner.title}
          </h2>
          <p className="mt-1 text-sm text-orchard-900/65">
            {locale === "en" ? (
              <>
                Upload a clear daylight photo of a mango leaf, flower panicle, branch, or fruit to
                spot likely diseases and get matching organic or treatment liquids in{" "}
                <strong>{meta.nativeName}</strong>.
              </>
            ) : (
              pack.features.scanner.description
            )}
          </p>
        </div>

        <ReadInLanguageBar
          compact
          title={pack.features.scanner.title}
          nativeText={locale === "en" ? undefined : pack.features.scanner.description}
          readText="Upload a clear daylight photo of a mango leaf, flower, branch, or fruit to detect diseases and get matching organic or treatment liquids in your own Indian language."
        />

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
        />

        {previewUrl ? (
          <div className="relative overflow-hidden rounded-2xl border border-orchard-200 bg-[#f4f1ea]">
            <img
              src={previewUrl}
              alt="Selected mango plant photo for disease scan"
              className="aspect-[4/3] w-full object-cover"
            />
            <button
              type="button"
              onClick={() => handleFileChange(null)}
              aria-label="Remove selected photo"
              className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-bold text-orchard-950 shadow-sm hover:bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Change Photo
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-orchard-300 bg-orchard-50/60 p-6 text-center transition hover:border-orchard-600 hover:bg-orchard-50"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-orchard-700 shadow-sm">
              <ImageUp className="h-7 w-7" />
            </div>
            <p className="mt-3 text-sm font-bold text-orchard-950">
              {isKn
                ? "ಎಲೆ, ಹೂವು ಅಥವಾ ಹಣ್ಣಿನ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ಇಲ್ಲಿ ಒತ್ತಿ"
                : "Tap to upload leaf, flower, or fruit photo"}
            </p>
            <p className="mt-1 text-xs text-orchard-900/60">
              {isKn
                ? "JPEG, PNG ಅಥವಾ WebP · ಗರಿಷ್ಠ 8 MB · ಹಗಲು ಬೆಳಕಿನ ಫೋಟೋ ಉತ್ತಮ"
                : "JPEG, PNG, or WebP · Max 8 MB · Daylight gives best accuracy"}
            </p>
          </button>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn-secondary flex-1 text-xs"
          >
            <Camera className="h-4 w-4" />
            {isKn
              ? previewUrl
                ? "ಬೇರೆ ಫೋಟೋ ಆಯ್ಕೆ ಮಾಡಿ"
                : "ಫೋಟೋ ಆಯ್ಕೆ ಮಾಡಿ"
              : previewUrl
              ? "Pick Another"
              : "Choose Photo"}
          </button>
          <button
            type="button"
            onClick={() => void runDiagnosis()}
            disabled={!file || scanning}
            className="btn-primary flex-1 text-xs disabled:opacity-50"
          >
            {scanning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {isKn ? "ಪರಿಶೀಲಿಸುತ್ತಿದೆ…" : "Scanning…"}
              </>
            ) : (
              <>
                <Leaf className="h-4 w-4" />
                {isKn ? "ರೋಗ ಪತ್ತೆ ಮಾಡಿ" : "Scan for Disease"}
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>{error}</p>
          </div>
        )}
      </div>

      {/* Right: Diagnosis Report */}
      <div className="card flex flex-col justify-between p-6 lg:col-span-7">
        {!result && !scanning && (
          <div dir={meta.dir} className="flex flex-1 flex-col items-center justify-center py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-mango-100 text-mango-700">
              <Leaf className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-display text-lg font-extrabold text-orchard-950">
              {isKn
                ? "ತೋಟದ ರೋಗ ಲಕ್ಷಣಗಳನ್ನು ಪರೀಕ್ಷಿಸಲು ಸಿದ್ಧವಾಗಿದೆ"
                : "Ready to diagnose orchard symptoms"}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-orchard-900/65">
              {isKn
                ? "ಅಂಥ್ರಾಕ್ನೋಸ್ ಕಲೆಗಳು, ಬೂದಿ ರೋಗ, ಬ್ಯಾಕ್ಟೀರಿಯಲ್ ಕಲೆ, ಡೈಬ್ಯಾಕ್, ಕಪ್ಪು ಮಸಿ ರೋಗ, ಕೆಂಪು ತುಕ್ಕು ಮತ್ತು ಆರೋಗ್ಯಕರ ಎಲೆಗಳ ತಪಾಸಣೆಗೆ ಉಪಯುಕ್ತ."
                : "Works for Anthracnose spots, Powdery Mildew panicles, Bacterial Black Spot, Dieback, Sooty Mould, Red Rust, and healthy checkups."}
            </p>
            <div className="mt-6 grid w-full max-w-md grid-cols-3 gap-2 text-[11px] text-orchard-900/70">
              <div className="rounded-xl bg-orchard-50 p-2.5">
                <p className="font-bold text-orchard-900">{isKn ? "1. ಫೋಟೋ" : "1. Photo"}</p>
                <p className="mt-0.5">{isKn ? "ಸ್ಪಷ್ಟ ಹತ್ತಿರದ ಫೋಟೋ" : "Clear close-up"}</p>
              </div>
              <div className="rounded-xl bg-orchard-50 p-2.5">
                <p className="font-bold text-orchard-900">{isKn ? "2. ಸ್ಕ್ಯಾನ್" : "2. Scan"}</p>
                <p className="mt-0.5">{isKn ? "AI ಚಿತ್ರ ಪರಿಶೀಲನೆ" : "AI visual check"}</p>
              </div>
              <div className="rounded-xl bg-orchard-50 p-2.5">
                <p className="font-bold text-orchard-900">{isKn ? "3. ಚಿಕಿತ್ಸೆ" : "3. Treat"}</p>
                <p className="mt-0.5">{isKn ? "ಸಾವಯವ & ಲಿಕ್ವಿಡ್" : "Organic & liquids"}</p>
              </div>
            </div>
          </div>
        )}

        {scanning && (
          <div className="flex flex-1 flex-col items-center justify-center py-14 text-center">
            <Loader2 className="h-10 w-10 animate-spin text-orchard-700" />
            <p className="mt-4 font-display text-lg font-bold text-orchard-950">
              Inspecting leaf and fruit symptoms…
            </p>
            <p className="mt-1 text-xs text-orchard-900/60">
              Checking lesions, mould patterns, and matching organic treatments
            </p>
          </div>
        )}

        {result && (
          <div dir={meta.dir} className="space-y-5">
            <ReadInLanguageBar
              compact
              showLanguagePicker={false}
              title={result.diseaseName}
              nativeText={
                locale === "en"
                  ? undefined
                  : `${result.diseaseName}. ${result.organicAdvice} ${result.immediateActions.join(". ")}`
              }
              readText={`${result.diseaseName}. ${result.organicAdvice} ${result.immediateActions.join(". ")}`}
            />
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-orchard-100 pb-4">
              <div>
                <p className="text-xs font-semibold text-orchard-900/60">
                  {result.plantPart} · {result.severity} severity ·{" "}
                  <span className="tabular-nums">{result.confidencePct}% confidence</span>
                </p>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-orchard-950">
                  {result.diseaseName}
                </h3>
                {result.scientificName && (
                  <p className="text-xs italic text-orchard-900/55">{result.scientificName}</p>
                )}
              </div>
              {matchedDisease && onOpenDiseaseGuide && (
                <button
                  type="button"
                  onClick={() => onOpenDiseaseGuide(matchedDisease.id)}
                  className="btn-secondary text-xs"
                >
                  Open Full Guide
                </button>
              )}
            </div>

            {result.organicAdvice && (
              <div className="rounded-xl bg-orchard-50 p-4 text-sm text-orchard-950">
                <p className="text-xs font-bold uppercase tracking-wider text-orchard-800">
                  Recommended Care &amp; Organic Advice
                </p>
                <p className="mt-1 leading-relaxed text-orchard-900/85">{result.organicAdvice}</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {result.visibleSymptoms.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-orchard-900/65">
                    Visible Signs Observed
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-orchard-900/85">
                    {result.visibleSymptoms.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mango-500" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.immediateActions.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-orchard-900/65">
                    Immediate Next Steps
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-orchard-900/85">
                    {result.immediateActions.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orchard-700" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {result.recommendedLiquidIds.length > 0 && (
              <div className="border-t border-orchard-100 pt-4">
                <h4 className="font-display text-base font-extrabold text-orchard-950">
                  Matching Treatment &amp; Organic Liquids
                </h4>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {result.recommendedLiquidIds.map((lid) => {
                    const prod = treatmentLiquids.find((p) => p.id === lid);
                    if (!prod) return null;
                    const inCart = getCartQty(prod.id);
                    return (
                      <div
                        key={prod.id}
                        className="flex items-center gap-3 rounded-xl border border-orchard-200 p-3"
                      >
                        <img
                          src={prod.image}
                          alt={prod.name}
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 shrink-0 rounded-lg bg-[#f4f1ea] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-orchard-950">{prod.name}</p>
                          <p className="text-[11px] text-orchard-900/60 tabular-nums">
                            {prod.isOrganic ? "Organic · " : ""}
                            {formatINR(prod.pricePerUnit)} · {prod.dosageMlPerLitre} ml/L
                          </p>
                          <button
                            type="button"
                            onClick={() => addTreatmentToCart(prod.id, 1)}
                            className={cn(
                              "mt-1.5 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold text-white transition",
                              inCart > 0
                                ? "bg-orchard-800 hover:bg-orchard-900"
                                : "bg-orchard-700 hover:bg-orchard-800"
                            )}
                          >
                            {inCart > 0 ? (
                              <>
                                <Check className="h-3 w-3" /> In Cart ({inCart}) +1
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="h-3 w-3" /> Add Liquid
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="text-[11px] text-orchard-900/55">{result.disclaimer}</p>
          </div>
        )}
      </div>
    </div>
  );
}
