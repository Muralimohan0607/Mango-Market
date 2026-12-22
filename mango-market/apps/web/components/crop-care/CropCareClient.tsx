"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Droplets,
  FlaskConical,
  Leaf,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingCart,
  Star,
  X,
} from "lucide-react";
import {
  DISEASE_CATEGORY_LABELS,
  MANGO_DISEASES,
  ORGANIC_SOLUTIONS,
  TREATMENT_CATEGORY_LABELS,
} from "@/lib/crop-care-data";
import { DiseasePhotoScanner } from "./DiseasePhotoScanner";
import { SeasonalCareCalendar } from "./SeasonalCareCalendar";
import { useI18n } from "@/lib/i18n";
import { getFeaturesHubPack } from "@/lib/i18n/features-hub";
import { useStore } from "@/lib/store";
import type {
  DiseaseCategory,
  MangoDisease,
  OrganicTreatmentSolution,
  TreatmentCategory,
  TreatmentLiquidProduct,
} from "@/lib/types";
import { cn, formatINR } from "@/lib/utils";

type ActiveTab = "diseases" | "scanner" | "organic" | "calendar" | "liquids" | "calculator";
type SortOption = "recommended" | "price_asc" | "price_desc" | "rating";

const TANK_SIZES = [15, 16, 20, 200] as const;

function DiseaseFallbackArt({ disease }: { disease: MangoDisease }) {
  const toneClasses: Record<MangoDisease["accentTone"], string> = {
    amber: "from-amber-100 via-mango-50 to-orange-100 text-amber-800",
    emerald: "from-emerald-100 via-orchard-50 to-lime-100 text-orchard-800",
    teal: "from-teal-100 via-cyan-50 to-emerald-50 text-teal-900",
    rose: "from-rose-100 via-amber-50 to-orange-100 text-rose-900",
  };

  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br p-5",
        toneClasses[disease.accentTone]
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-semibold tracking-wide opacity-80">
          {disease.affectedParts}
        </span>
        <span className="shrink-0 opacity-70">
          {disease.category === "bacterial" ? (
            <Droplets className="h-5 w-5" />
          ) : disease.category === "pest_linked" ? (
            <AlertTriangle className="h-5 w-5" />
          ) : (
            <Leaf className="h-5 w-5" />
          )}
        </span>
      </div>

      {/* Subtle botanical leaf & spore field-guide SVG */}
      <svg
        viewBox="0 0 220 90"
        className="mx-auto my-2 h-20 w-full opacity-35"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M25 68 C70 18, 145 12, 195 26 C155 68, 95 82, 25 68 Z"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path
          d="M25 68 C82 52, 134 38, 195 26"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="96" cy="42" r="5" fill="currentColor" opacity="0.65" />
        <circle cx="118" cy="52" r="3.5" fill="currentColor" opacity="0.5" />
        <circle cx="142" cy="36" r="4" fill="currentColor" opacity="0.6" />
        <circle cx="78" cy="58" r="3" fill="currentColor" opacity="0.45" />
      </svg>

      <p className="text-xs font-medium italic opacity-80">{disease.scientificName}</p>
    </div>
  );
}

export function CropCareClient() {
  const { locale, meta } = useI18n();
  const pack = getFeaturesHubPack(locale);
  const isKn = locale === "kn";
  const {
    treatmentLiquids,
    treatmentCart,
    addTreatmentToCart,
    updateTreatmentCartQty,
  } = useStore();

  const [tab, setTab] = useState<ActiveTab>("diseases");
  const [diseaseSearch, setDiseaseSearch] = useState("");
  const [diseaseCategory, setDiseaseCategory] = useState<"all" | DiseaseCategory>("all");

  const [liquidSearch, setLiquidSearch] = useState("");
  const [liquidCategory, setLiquidCategory] = useState<"all" | TreatmentCategory>("all");
  const [organicOnly, setOrganicOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("recommended");

  const [selectedDisease, setSelectedDisease] = useState<MangoDisease | null>(null);
  const [selectedOrganic, setSelectedOrganic] = useState<OrganicTreatmentSolution | null>(null);
  const [organicSearch, setOrganicSearch] = useState("");
  const [organicTradition, setOrganicTradition] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<TreatmentLiquidProduct | null>(null);
  const [modalQty, setModalQty] = useState(1);

  // Calculator state
  const [calcProductId, setCalcProductId] = useState(treatmentLiquids[0]?.id ?? "liq-azoxypro");
  const [tankSizeL, setTankSizeL] = useState<number>(20);
  const [tankCount, setTankCount] = useState<number>(10);

  // Honor section hashes on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hash === "#scanner") setTab("scanner");
    else if (window.location.hash === "#organic") setTab("organic");
    else if (window.location.hash === "#calendar") setTab("calendar");
    else if (window.location.hash === "#liquids") setTab("liquids");
    else if (window.location.hash === "#calculator") setTab("calculator");
  }, []);

  const getCartQty = (productId: string) =>
    treatmentCart.find((item) => item.productId === productId)?.quantity ?? 0;

  const filteredDiseases = useMemo(() => {
    const q = diseaseSearch.trim().toLowerCase();
    return MANGO_DISEASES.filter((d) => {
      if (diseaseCategory !== "all" && d.category !== diseaseCategory) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.scientificName.toLowerCase().includes(q) ||
        d.localHint.toLowerCase().includes(q) ||
        d.symptoms.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [diseaseCategory, diseaseSearch]);

  const organicLiquidCount = useMemo(
    () => treatmentLiquids.filter((p) => p.isOrganic).length,
    [treatmentLiquids]
  );

  const filteredOrganic = useMemo(() => {
    const q = organicSearch.trim().toLowerCase();
    return ORGANIC_SOLUTIONS.filter((sol) => {
      if (organicTradition !== "all" && sol.tradition !== organicTradition) return false;
      if (!q) return true;
      return (
        sol.name.toLowerCase().includes(q) ||
        sol.targetIssues.toLowerCase().includes(q) ||
        sol.summary.toLowerCase().includes(q) ||
        sol.ingredients.some((i) => i.toLowerCase().includes(q))
      );
    });
  }, [organicSearch, organicTradition]);

  const filteredLiquids = useMemo(() => {
    const q = liquidSearch.trim().toLowerCase();
    const list = treatmentLiquids.filter((p) => {
      if (liquidCategory !== "all" && p.type !== liquidCategory) return false;
      if (organicOnly && !p.isOrganic) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.activeIngredient.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.targetDiseaseIds.some((did) => {
          const d = MANGO_DISEASES.find((x) => x.id === did);
          return d ? d.name.toLowerCase().includes(q) : false;
        })
      );
    });

    if (sortBy === "price_asc") return [...list].sort((a, b) => a.pricePerUnit - b.pricePerUnit);
    if (sortBy === "price_desc") return [...list].sort((a, b) => b.pricePerUnit - a.pricePerUnit);
    if (sortBy === "rating") return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [liquidCategory, liquidSearch, organicOnly, sortBy, treatmentLiquids]);

  const calcProduct =
    treatmentLiquids.find((p) => p.id === calcProductId) ?? treatmentLiquids[0];
  const dosePerTankMl = calcProduct ? Math.round(calcProduct.dosageMlPerLitre * tankSizeL * 10) / 10 : 0;
  const totalWaterL = tankSizeL * tankCount;
  const totalLiquidMl = Math.round(dosePerTankMl * tankCount);
  const bottlesNeeded = calcProduct
    ? Math.max(1, Math.ceil(totalLiquidMl / calcProduct.packVolumeMl))
    : 1;
  const estimatedCost = calcProduct ? bottlesNeeded * calcProduct.pricePerUnit : 0;

  const jumpToLiquidsForDisease = (disease: MangoDisease) => {
    setLiquidSearch(disease.name.split(" ")[0]);
    setLiquidCategory("all");
    setOrganicOnly(false);
    setSelectedDisease(null);
    setTab("liquids");
    window.scrollTo({ top: 380, behavior: "smooth" });
  };

  const openProductModal = (product: TreatmentLiquidProduct) => {
    setSelectedProduct(product);
    setModalQty(1);
  };

  return (
    <div className="container-app py-6 sm:py-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-orchard-950 shadow-card">
        <img
          src="/images/crop-care/hero.jpg"
          alt="Healthy Indian Alphonso mango orchard at golden hour"
          referrerPolicy="no-referrer"
          className="h-[300px] w-full object-cover object-center sm:h-[340px]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-orchard-950/90 via-orchard-950/65 to-orchard-950/20"
          aria-hidden="true"
        />
        <div dir={meta.dir} className="absolute inset-0 flex flex-col justify-center p-6 sm:p-10 lg:p-12">
          <p className="text-xs font-semibold tracking-wide text-mango-300">
            {isKn
              ? "ತೋಟದ ಆರೋಗ್ಯ · ರೋಗ ಮಾರ್ಗದರ್ಶಿ & ಔಷಧಿ ಸ್ಟೋರ್"
              : locale === "en"
              ? "Orchard Health · Field Guide & Input Store"
              : pack.roleLabel}
          </p>
          <h1
            className="mt-2 max-w-2xl font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-[42px]"
            style={{ textWrap: "balance" }}
          >
            {isKn
              ? "ಮಾವಿನ ರೋಗಗಳು, ಪರಿಹಾರಗಳು & ಚಿಕಿತ್ಸಾ ಲಿಕ್ವಿಡ್‌ಗಳು"
              : locale === "en"
              ? "Mango diseases, solutions & treatment liquids"
              : pack.features.scanner.title}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
            {locale === "en"
              ? "Identify common Indian mango infections, compare organic and targeted spray plans, and order treatment liquids straight into your Mango Market cart."
              : pack.features.scanner.description}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setTab("liquids")}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-mango-400 px-5 text-sm font-extrabold text-orchard-950 transition hover:bg-mango-300 active:scale-[0.98]"
            >
              <ShoppingCart className="h-4 w-4" />
              {isKn ? "ಚಿಕಿತ್ಸಾ ಲಿಕ್ವಿಡ್ ಖರೀದಿಸಿ" : "Shop Treatment Liquids"}
            </button>
            <button
              type="button"
              onClick={() => setTab("organic")}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <Leaf className="h-4 w-4 text-mango-300" />
              {pack.features.scanner.secondary}
            </button>
            <button
              type="button"
              onClick={() => setTab("diseases")}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              {isKn ? "ರೋಗಗಳ ಪಟ್ಟಿ" : "Disease Guide"}
            </button>
            <button
              type="button"
              onClick={() => setTab("scanner")}
              className="inline-flex h-11 items-center gap-1.5 px-2 text-sm font-semibold text-mango-200 underline decoration-mango-300/60 underline-offset-4 transition hover:text-white"
            >
              <Camera className="h-4 w-4" />
              {pack.features.scanner.cta}
            </button>
          </div>
        </div>
      </section>

      {/* Single-Row Clean Segmented Tab Switcher + Quick Stats */}
      <div className="mt-7 flex flex-col justify-between gap-4 border-b border-orchard-200/70 pb-4 lg:flex-row lg:items-center">
        <div className="inline-flex w-full flex-wrap gap-1 rounded-xl bg-orchard-100/70 p-1 lg:w-auto">
          {(
            [
              {
                id: "diseases",
                label: isKn
                  ? `ರೋಗಗಳು (${MANGO_DISEASES.length})`
                  : `Diseases (${MANGO_DISEASES.length})`,
                icon: AlertTriangle,
              },
              {
                id: "scanner",
                label: isKn ? "ಫೋಟೋ ಸ್ಕ್ಯಾನರ್" : locale === "en" ? "Photo Scanner" : pack.features.scanner.cta,
                icon: Camera,
              },
              {
                id: "organic",
                label: isKn
                  ? `ಸಾವಯವ (${ORGANIC_SOLUTIONS.length})`
                  : `Organic (${ORGANIC_SOLUTIONS.length})`,
                icon: Leaf,
              },
              {
                id: "calendar",
                label: isKn ? "ಕ್ಯಾಲೆಂಡರ್" : locale === "en" ? "Care Calendar" : pack.features.calendar.cta,
                icon: Clock,
              },
              {
                id: "liquids",
                label: isKn
                  ? `ಲಿಕ್ವಿಡ್‌ಗಳು (${treatmentLiquids.length})`
                  : `Liquids (${treatmentLiquids.length})`,
                icon: FlaskConical,
              },
              {
                id: "calculator",
                label: isKn ? "ಡೋಸೇಜ್" : "Calculator",
                icon: Calculator,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition whitespace-nowrap sm:text-sm lg:flex-none",
                  active
                    ? "bg-white text-orchard-950 shadow-sm"
                    : "text-orchard-900/70 hover:text-orchard-950"
                )}
              >
                <Icon className="h-4 w-4 shrink-0 text-orchard-700" />
                {item.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-orchard-900/65 tabular-nums">
          Free agri-parcel shipping on liquids ≥ {formatINR(2500)} · Organic &amp; conventional
          options
        </p>
      </div>

      {/* TAB 1: DISEASE GUIDE & SOLUTIONS */}
      {tab === "diseases" && (
        <section className="mt-6 space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-700/65" />
              <input
                type="search"
                value={diseaseSearch}
                onChange={(e) => setDiseaseSearch(e.target.value)}
                placeholder="Search black spot, powdery mildew, rot…"
                className="input pl-9"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(DISEASE_CATEGORY_LABELS) as ("all" | DiseaseCategory)[]).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setDiseaseCategory(cat)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap",
                      diseaseCategory === cat
                        ? "bg-orchard-700 text-white"
                        : "bg-white text-orchard-900/75 hover:bg-orchard-50"
                    )}
                  >
                    {DISEASE_CATEGORY_LABELS[cat]}
                  </button>
                )
              )}
            </div>
          </div>

          {filteredDiseases.length === 0 ? (
            <div className="rounded-2xl border border-orchard-200 bg-white p-10 text-center">
              <p className="font-display text-lg font-bold text-orchard-900">
                No matching mango diseases found
              </p>
              <p className="mt-1 text-sm text-orchard-900/60">
                Try clearing your search or selecting All Diseases.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDiseaseSearch("");
                  setDiseaseCategory("all");
                }}
                className="btn-secondary mt-4 text-xs"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {filteredDiseases.map((disease) => {
                const matchedLiquids = disease.recommendedLiquidIds
                  .map((id) => treatmentLiquids.find((p) => p.id === id))
                  .filter(Boolean) as TreatmentLiquidProduct[];
                return (
                  <article
                    key={disease.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-orchard-200/80 bg-white transition hover:-translate-y-0.5 hover:shadow-card"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedDisease(disease)}
                      className="group relative aspect-[16/9] w-full overflow-hidden text-left"
                    >
                      {disease.image ? (
                        <>
                          <img
                            src={disease.image}
                            alt={`${disease.name} symptoms on mango`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                          />
                          <div
                            className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
                            aria-hidden="true"
                          />
                          <span className="absolute bottom-3 left-4 text-xs font-medium italic text-white/90">
                            {disease.scientificName}
                          </span>
                        </>
                      ) : (
                        <DiseaseFallbackArt disease={disease} />
                      )}
                    </button>

                    <div className="flex flex-1 flex-col p-5">
                      {/* Clean unboxed metadata */}
                      <div className="flex flex-wrap items-center gap-2 text-xs text-orchard-900/60">
                        <span className="font-semibold text-orchard-800">
                          {DISEASE_CATEGORY_LABELS[disease.category]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={cn(
                            "font-semibold",
                            disease.severity === "High"
                              ? "text-red-700"
                              : disease.severity === "Moderate"
                              ? "text-amber-800"
                              : "text-orchard-700"
                          )}
                        >
                          {disease.severity} risk
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{disease.season}</span>
                      </div>

                      <h2 className="mt-1.5 font-display text-xl font-extrabold text-orchard-950">
                        {disease.name}
                      </h2>
                      <p className="mt-1 text-sm leading-relaxed text-orchard-900/75">
                        {disease.summary}
                      </p>

                      {/* Key Symptoms */}
                      <div className="mt-4 space-y-1.5 border-t border-orchard-100 pt-3.5 text-xs text-orchard-900/80">
                        <p className="font-bold text-orchard-900">Key signs to spot</p>
                        <ul className="space-y-1">
                          {disease.symptoms.slice(0, 2).map((sym) => (
                            <li key={sym} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mango-500" />
                              <span>{sym}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Quick Recommended Solutions */}
                      <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-orchard-100 pt-3.5 text-xs sm:grid-cols-2">
                        <div>
                          <p className="font-bold text-orchard-800">Organic Option</p>
                          <p className="mt-0.5 line-clamp-2 text-orchard-900/70">
                            {disease.organicSolution}
                          </p>
                        </div>
                        <div>
                          <p className="font-bold text-mango-900">Targeted Spray</p>
                          <p className="mt-0.5 line-clamp-2 text-orchard-900/70">
                            {disease.chemicalSolution}
                          </p>
                        </div>
                      </div>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-orchard-100 pt-4">
                        <button
                          type="button"
                          onClick={() => setSelectedDisease(disease)}
                          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orchard-800 hover:text-orchard-600"
                        >
                          Full Treatment Plan
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (matchedLiquids[0]) openProductModal(matchedLiquids[0]);
                            else jumpToLiquidsForDisease(disease);
                          }}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-mango-400 px-3.5 text-xs font-extrabold text-orchard-950 transition hover:bg-mango-300"
                        >
                          <FlaskConical className="h-3.5 w-3.5" />
                          {matchedLiquids.length} Treatment Liquid
                          {matchedLiquids.length > 1 ? "s" : ""}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB: AI LEAF & DISEASE PHOTO SCANNER */}
      {tab === "scanner" && (
        <section id="scanner" className="mt-6">
          <DiseasePhotoScanner
            onOpenDiseaseGuide={(diseaseId) => {
              const found = MANGO_DISEASES.find((d) => d.id === diseaseId);
              if (found) setSelectedDisease(found);
            }}
          />
        </section>
      )}

      {/* TAB: SEASONAL CARE CALENDAR */}
      {tab === "calendar" && (
        <section id="calendar" className="mt-6">
          <SeasonalCareCalendar />
        </section>
      )}

      {/* TAB 2: ORGANIC SOLUTIONS & TRADITIONAL RECIPES */}
      {tab === "organic" && (
        <section id="organic" className="mt-6 space-y-6">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-orchard-200 bg-gradient-to-r from-orchard-50 via-white to-mango-50/70 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold text-orchard-800">
                100% Residue-Free · Export &amp; Pollinator Friendly
              </p>
              <h2 className="mt-0.5 font-display text-xl font-extrabold text-orchard-950">
                Organic mango treatments &amp; farm recipes
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-orchard-900/75 sm:text-sm">
                Make trusted Indian organic preparations like Panchagavya, Dashparni Ark, and Sour
                Buttermilk spray right on your farm — or order ready-to-use organic bio-liquids
                below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setLiquidCategory("all");
                setLiquidSearch("");
                setOrganicOnly(true);
                setTab("liquids");
                window.scrollTo({ top: 380, behavior: "smooth" });
              }}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-orchard-700 px-5 text-xs font-extrabold text-white transition hover:bg-orchard-800 whitespace-nowrap"
            >
              <ShoppingCart className="h-4 w-4" />
              Shop {organicLiquidCount} Organic Liquids
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-700/65" />
              <input
                type="search"
                value={organicSearch}
                onChange={(e) => setOrganicSearch(e.target.value)}
                placeholder="Search Panchagavya, neem, powdery mildew…"
                className="input pl-9"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { key: "all", label: "All Organic" },
                { key: "Vedic Bio-Input", label: "Vedic Bio-Inputs" },
                { key: "Herbal Extract", label: "Herbal Extracts" },
                { key: "Beneficial Microbe", label: "Bio-Microbes" },
                { key: "Home Farm Remedy", label: "Home Remedies" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setOrganicTradition(opt.key)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap",
                    organicTradition === opt.key
                      ? "bg-orchard-700 text-white"
                      : "bg-white text-orchard-900/75 hover:bg-orchard-50"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredOrganic.map((sol) => {
              const matchedLiquids = sol.recommendedLiquidIds
                .map((id) => treatmentLiquids.find((p) => p.id === id))
                .filter(Boolean) as TreatmentLiquidProduct[];
              const primaryLiquid = matchedLiquids[0];
              const primaryQty = primaryLiquid ? getCartQty(primaryLiquid.id) : 0;

              return (
                <article
                  key={sol.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-orchard-200/80 bg-white transition hover:-translate-y-0.5 hover:shadow-card"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedOrganic(sol)}
                    className="group relative aspect-[16/9] w-full overflow-hidden bg-[#f4f1ea] text-left"
                  >
                    {sol.image ? (
                      <>
                        <img
                          src={sol.image}
                          alt={sol.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
                        <div
                          className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
                          aria-hidden="true"
                        />
                        <span className="absolute bottom-3 left-4 text-xs font-semibold text-white/95">
                          {sol.tradition} · {sol.prepTime}
                        </span>
                      </>
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-emerald-50 via-orchard-50 to-mango-50 p-5 text-orchard-900">
                        <span className="text-xs font-semibold opacity-80">{sol.tradition}</span>
                        <div className="flex items-center gap-3">
                          <Leaf className="h-10 w-10 text-orchard-700/60" />
                          <p className="font-display text-lg font-extrabold text-orchard-950">
                            {sol.prepTime}
                          </p>
                        </div>
                        <p className="text-xs font-medium text-orchard-800/80">
                          Zero-residue orchard preparation
                        </p>
                      </div>
                    )}
                  </button>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-orchard-900/60">
                      <span className="font-semibold text-orchard-800">{sol.dilutionRate}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sol.frequency}</span>
                    </div>

                    <h3 className="mt-1.5 font-display text-xl font-extrabold text-orchard-950">
                      {sol.name}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-orchard-900/75">
                      {sol.summary}
                    </p>

                    <div className="mt-3.5 border-t border-orchard-100 pt-3 text-xs text-orchard-900/80">
                      <p>
                        <strong className="text-orchard-950">Helps with:</strong> {sol.targetIssues}
                      </p>
                      <p className="mt-1">
                        <strong className="text-orchard-950">Best stage:</strong> {sol.bestStage}
                      </p>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-orchard-100 pt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedOrganic(sol)}
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-orchard-800 hover:text-orchard-600"
                      >
                        Full Recipe &amp; Steps
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>

                      {primaryLiquid && (
                        <button
                          type="button"
                          onClick={() => addTreatmentToCart(primaryLiquid.id, 1)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-orchard-700 px-3.5 text-xs font-extrabold text-white transition hover:bg-orchard-800"
                        >
                          {primaryQty > 0 ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              In Cart ({primaryQty}) · +1
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="h-3.5 w-3.5" />
                              Buy Bottle · {formatINR(primaryLiquid.pricePerUnit)}
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: TREATMENT LIQUIDS STORE (FOR SALE) */}
      {tab === "liquids" && (
        <section id="liquids" className="mt-6 space-y-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-700/65" />
                <input
                  type="search"
                  value={liquidSearch}
                  onChange={(e) => setLiquidSearch(e.target.value)}
                  placeholder="Search liquid, active ingredient, disease…"
                  className="input pl-9"
                />
              </div>

              <button
                type="button"
                onClick={() => setOrganicOnly((v) => !v)}
                className={cn(
                  "inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition whitespace-nowrap",
                  organicOnly
                    ? "border-orchard-700 bg-orchard-700 text-white"
                    : "border-orchard-200 bg-white text-orchard-900 hover:bg-orchard-50"
                )}
              >
                <Leaf className="h-3.5 w-3.5" />
                Organic Only
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-liquids" className="text-xs font-semibold text-orchard-900/65">
                Sort
              </label>
              <select
                id="sort-liquids"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="input h-10 w-auto py-1.5 text-xs font-semibold"
              >
                <option value="recommended">Recommended</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(TREATMENT_CATEGORY_LABELS) as ("all" | TreatmentCategory)[]).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setLiquidCategory(cat)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap",
                    liquidCategory === cat
                      ? "bg-orchard-700 text-white"
                      : "bg-white text-orchard-900/75 hover:bg-orchard-50"
                  )}
                >
                  {TREATMENT_CATEGORY_LABELS[cat]}
                </button>
              )
            )}
          </div>

          {filteredLiquids.length === 0 ? (
            <div className="rounded-2xl border border-orchard-200 bg-white p-10 text-center">
              <p className="font-display text-lg font-bold text-orchard-900">
                No treatment liquids match these filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setLiquidSearch("");
                  setLiquidCategory("all");
                  setOrganicOnly(false);
                }}
                className="btn-secondary mt-4 text-xs"
              >
                Show All Liquids
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredLiquids.map((product) => {
                const qty = getCartQty(product.id);
                const discountPct =
                  product.originalPricePerUnit > product.pricePerUnit
                    ? Math.round(
                        ((product.originalPricePerUnit - product.pricePerUnit) /
                          product.originalPricePerUnit) *
                          100
                      )
                    : 0;

                return (
                  <article
                    key={product.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-orchard-200/80 bg-white transition hover:-translate-y-0.5 hover:shadow-card"
                  >
                    <button
                      type="button"
                      onClick={() => openProductModal(product)}
                      className="group relative aspect-[4/3] w-full overflow-hidden bg-[#f4f1ea] text-left"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    </button>

                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-orchard-900/55">
                        <span className="truncate uppercase tracking-wider">
                          {TREATMENT_CATEGORY_LABELS[product.type]} ·{" "}
                          {product.isOrganic ? "Organic" : "Targeted"}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-0.5 text-orchard-900 tabular-nums">
                          <Star className="h-3 w-3 fill-mango-400 text-mango-500" />
                          {product.rating}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openProductModal(product)}
                        className="mt-1.5 text-left font-display text-base font-bold leading-snug text-orchard-950 hover:text-orchard-700"
                      >
                        {product.name}
                      </button>

                      <p className="mt-1 line-clamp-1 text-xs text-orchard-900/65">
                        {product.packSizeLabel} · {product.activeIngredient}
                      </p>

                      <p className="mt-2 text-xs text-orchard-800/85 tabular-nums">
                        Dose: {product.dosageMlPerLitre} ml/L · PHI{" "}
                        {product.preHarvestIntervalDays === 0
                          ? "0 days"
                          : `${product.preHarvestIntervalDays} days`}
                      </p>

                      <div className="mt-auto flex items-end justify-between gap-3 border-t border-orchard-100 pt-3.5">
                        <div className="tabular-nums">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-display text-lg font-extrabold text-orchard-950">
                              {formatINR(product.pricePerUnit)}
                            </span>
                            {discountPct > 0 && (
                              <span className="text-xs text-orchard-900/45 line-through">
                                {formatINR(product.originalPricePerUnit)}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-orchard-900/55">
                            per {product.unitLabel} · {product.availableUnits} left
                          </p>
                        </div>

                        {qty > 0 ? (
                          <div className="inline-flex h-10 items-center overflow-hidden rounded-xl bg-orchard-700 text-white">
                            <button
                              type="button"
                              onClick={() => updateTreatmentCartQty(product.id, qty - 1)}
                              aria-label={`Decrease quantity of ${product.name}`}
                              className="flex h-full w-9 items-center justify-center hover:bg-orchard-800"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[28px] text-center text-xs font-extrabold tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateTreatmentCartQty(product.id, qty + 1)}
                              aria-label={`Increase quantity of ${product.name}`}
                              className="flex h-full w-9 items-center justify-center hover:bg-orchard-800"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addTreatmentToCart(product.id, 1)}
                            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-orchard-700 px-4 text-xs font-extrabold text-white transition hover:bg-orchard-800 active:scale-[0.98]"
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            ADD
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: SPRAY DOSAGE CALCULATOR */}
      {tab === "calculator" && calcProduct && (
        <section id="calculator" className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="card space-y-5 p-6 lg:col-span-7">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-orchard-950">
                Orchard spray dosage calculator
              </h2>
              <p className="mt-1 text-sm text-orchard-900/65">
                Pick a treatment liquid and tank size to estimate exact liquid needed and bottles
                to order.
              </p>
            </div>

            <div>
              <label htmlFor="calc-product" className="label">
                Treatment Liquid
              </label>
              <select
                id="calc-product"
                value={calcProduct.id}
                onChange={(e) => setCalcProductId(e.target.value)}
                className="input"
              >
                {treatmentLiquids.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.dosageMlPerLitre} ml/L ({p.packSizeLabel}, ₹{p.pricePerUnit})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="label">Sprayer Tank Capacity</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TANK_SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setTankSizeL(size)}
                    className={cn(
                      "rounded-xl border py-2.5 text-sm font-bold transition tabular-nums",
                      tankSizeL === size
                        ? "border-orchard-700 bg-orchard-700 text-white"
                        : "border-orchard-200 bg-white text-orchard-900 hover:bg-orchard-50"
                    )}
                  >
                    {size} L
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="tank-count" className="label mb-0">
                  Number of Tanks to Spray
                </label>
                <span className="text-sm font-extrabold text-orchard-900 tabular-nums">
                  {tankCount} tank{tankCount > 1 ? "s" : ""} ({totalWaterL} L water)
                </span>
              </div>
              <input
                id="tank-count"
                type="range"
                min={1}
                max={40}
                value={tankCount}
                onChange={(e) => setTankCount(Number(e.target.value))}
                className="mt-3 w-full accent-orchard-700"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  { label: "0.5 Acre (~5 tanks)", tanks: 5 },
                  { label: "1 Acre (~10 tanks)", tanks: 10 },
                  { label: "2 Acres (~20 tanks)", tanks: 20 },
                  { label: "3 Acres (~30 tanks)", tanks: 30 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setTankSizeL(20);
                      setTankCount(preset.tanks);
                    }}
                    className="rounded-lg bg-mango-50 px-3 py-1.5 text-xs font-semibold text-orchard-900 transition hover:bg-mango-100"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card flex flex-col justify-between bg-orchard-950 p-6 text-white lg:col-span-5">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-mango-300">Calculated Spray Mix</p>
              <h3 className="font-display text-xl font-extrabold text-white">
                {calcProduct.name}
              </h3>

              <div className="grid grid-cols-2 gap-4 border-y border-white/15 py-4 tabular-nums">
                <div>
                  <p className="text-xs text-white/65">Liquid per {tankSizeL} L tank</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-mango-300">
                    {dosePerTankMl} ml
                  </p>
                </div>
                <div>
                  <p className="text-xs text-white/65">Total liquid needed</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-white">
                    {totalLiquidMl >= 1000
                      ? `${(totalLiquidMl / 1000).toFixed(2)} L`
                      : `${totalLiquidMl} ml`}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-white/65">Bottles to order</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-white">
                    {bottlesNeeded} × {calcProduct.packSizeLabel.split(" ").slice(0, 2).join(" ")}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-white/65">Estimated cost</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-mango-300">
                    {formatINR(estimatedCost)}
                  </p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-white/75">
                {calcProduct.waterMixGuide}. Always pre-dissolve liquid in a small bucket before
                filling the full sprayer tank.
              </p>
            </div>

            <button
              type="button"
              onClick={() => addTreatmentToCart(calcProduct.id, bottlesNeeded)}
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-mango-400 px-5 text-sm font-extrabold text-orchard-950 transition hover:bg-mango-300 active:scale-[0.98]"
            >
              <ShoppingCart className="h-4 w-4" />
              Add {bottlesNeeded} {calcProduct.unitLabel}
              {bottlesNeeded > 1 ? "s" : ""} to Cart · {formatINR(estimatedCost)}
            </button>
          </div>
        </section>
      )}

      {/* Agronomy & Safety Notice */}
      <section className="mt-10 rounded-2xl border border-mango-200 bg-mango-50/70 p-5 text-xs leading-relaxed text-orchard-900/80 sm:flex sm:items-start sm:gap-3.5">
        <ShieldCheck className="mb-2 h-5 w-5 shrink-0 text-orchard-700 sm:mb-0 sm:mt-0.5" />
        <div>
          <p className="font-bold text-orchard-950">
            Responsible orchard care &amp; demo catalogue notice
          </p>
          <p className="mt-1">
            Always verify exact active ingredients, dilution rates, and pre-harvest intervals
            against the printed bottle label and your state KVK / CIB&amp;RC advisory before
            spraying. Avoid spraying during peak midday heat or heavy bee foraging hours, and wear
            gloves and eye protection. Product packshots are illustrative demo listings with local
            demo checkout.
          </p>
        </div>
      </section>

      {/* DISEASE DETAIL MODAL */}
      {selectedDisease && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-orchard-950/60 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedDisease(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="disease-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-52 w-full overflow-hidden">
              {selectedDisease.image ? (
                <img
                  src={selectedDisease.image}
                  alt={selectedDisease.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <DiseaseFallbackArt disease={selectedDisease} />
              )}
              <button
                type="button"
                onClick={() => setSelectedDisease(null)}
                aria-label="Close disease solution details"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-orchard-950 shadow-sm hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <p className="text-xs font-semibold text-orchard-700">
                  {DISEASE_CATEGORY_LABELS[selectedDisease.category]} · {selectedDisease.severity}{" "}
                  risk · {selectedDisease.season}
                </p>
                <h2
                  id="disease-modal-title"
                  className="mt-1 font-display text-2xl font-extrabold text-orchard-950"
                >
                  {selectedDisease.name}
                </h2>
                <p className="text-xs italic text-orchard-900/55">
                  {selectedDisease.scientificName}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-orchard-900/80">
                  {selectedDisease.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 border-y border-orchard-100 py-4 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-orchard-800">
                    Organic / Bio Solution
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-orchard-900/80">
                    {selectedDisease.organicSolution}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-mango-900">
                    Targeted Liquid Spray
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-orchard-900/80">
                    {selectedDisease.chemicalSolution}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-bold text-orchard-950">Symptoms to check</h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-orchard-900/80">
                    {selectedDisease.symptoms.map((sym) => (
                      <li key={sym} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mango-500" />
                        <span>{sym}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-orchard-950">Orchard prevention</h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-orchard-900/80">
                    {selectedDisease.preventionSteps.map((step) => (
                      <li key={step} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orchard-700" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl bg-orchard-50 p-3.5 text-xs text-orchard-900">
                <p className="flex items-center gap-1.5 font-bold">
                  <Clock className="h-3.5 w-3.5 text-orchard-700" />
                  Spray Schedule &amp; Pre-Harvest Timing
                </p>
                <p className="mt-1 text-orchard-900/80">{selectedDisease.spraySchedule}</p>
                <p className="mt-1 font-semibold text-orchard-800">
                  {selectedDisease.preHarvestNote}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-extrabold text-orchard-950">
                    Recommended Treatment Liquids
                  </h3>
                  <button
                    type="button"
                    onClick={() => jumpToLiquidsForDisease(selectedDisease)}
                    className="text-xs font-bold text-orchard-700 hover:underline"
                  >
                    See all in store
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {selectedDisease.recommendedLiquidIds.map((lid) => {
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
                            {formatINR(prod.pricePerUnit)} · {prod.dosageMlPerLitre} ml/L
                          </p>
                          <button
                            type="button"
                            onClick={() => addTreatmentToCart(prod.id, 1)}
                            className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-orchard-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-orchard-800"
                          >
                            {inCart > 0 ? (
                              <>
                                <Check className="h-3 w-3" /> In Cart ({inCart}) + Add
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
            </div>
          </div>
        </div>
      )}

      {/* ORGANIC SOLUTION RECIPE MODAL */}
      {selectedOrganic && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-orchard-950/60 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedOrganic(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="organic-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-emerald-50 via-orchard-50 to-mango-50">
              {selectedOrganic.image ? (
                <img
                  src={selectedOrganic.image}
                  alt={selectedOrganic.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-orchard-700">
                  <Leaf className="h-14 w-14 opacity-50" />
                </div>
              )}
              <button
                type="button"
                onClick={() => setSelectedOrganic(null)}
                aria-label="Close organic recipe modal"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-orchard-950 shadow-sm hover:bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <p className="text-xs font-semibold text-orchard-700">
                  {selectedOrganic.tradition} · {selectedOrganic.dilutionRate} ·{" "}
                  {selectedOrganic.frequency}
                </p>
                <h2
                  id="organic-modal-title"
                  className="mt-1 font-display text-2xl font-extrabold text-orchard-950"
                >
                  {selectedOrganic.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-orchard-900/80">
                  {selectedOrganic.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 border-y border-orchard-100 py-4 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-orchard-800">
                    Ingredients Needed
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-orchard-900/85">
                    {selectedOrganic.ingredients.map((ing) => (
                      <li key={ing} className="flex items-start gap-2">
                        <Leaf className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orchard-700" />
                        <span>{ing}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-mango-900">
                    Best Timing
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-orchard-900/80">
                    <strong>Stage:</strong> {selectedOrganic.bestStage}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-orchard-900/80">
                    <strong>Prep Time:</strong> {selectedOrganic.prepTime}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-orchard-900/80">
                    <strong>Spray Tip:</strong> {selectedOrganic.sprayTips}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-orchard-950">Step-by-step preparation</h3>
                <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-orchard-900/85">
                  {selectedOrganic.preparationSteps.map((step, idx) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orchard-100 text-[11px] font-extrabold text-orchard-800">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h3 className="font-display text-base font-extrabold text-orchard-950">
                  Buy Ready-to-Use Organic Liquids
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {selectedOrganic.recommendedLiquidIds.map((lid) => {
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
                            {formatINR(prod.pricePerUnit)} · {prod.packSizeLabel}
                          </p>
                          <button
                            type="button"
                            onClick={() => addTreatmentToCart(prod.id, 1)}
                            className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-orchard-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-orchard-800"
                          >
                            {inCart > 0 ? (
                              <>
                                <Check className="h-3 w-3" /> In Cart ({inCart}) + Add
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="h-3 w-3" /> Add Organic Liquid
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT DETAIL MODAL */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-orchard-950/60 p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="relative bg-[#f4f1ea] md:col-span-5">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  referrerPolicy="no-referrer"
                  className="h-64 w-full object-cover md:h-full"
                />
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  aria-label="Close product details"
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-orchard-950 shadow-sm md:hidden"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-col p-6 md:col-span-7">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-orchard-700">
                    {selectedProduct.brand} ·{" "}
                    {selectedProduct.isOrganic ? "Organic Bio" : "Targeted Care"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    aria-label="Close product details"
                    className="hidden h-8 w-8 items-center justify-center rounded-lg border border-orchard-200 text-orchard-900/70 hover:bg-orchard-50 md:flex"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h2
                  id="product-modal-title"
                  className="mt-1 font-display text-2xl font-extrabold text-orchard-950"
                >
                  {selectedProduct.name}
                </h2>
                <p className="mt-1 text-xs font-medium text-orchard-900/65">
                  {selectedProduct.activeIngredient} · {selectedProduct.packSizeLabel}
                </p>

                <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
                  <span className="font-display text-2xl font-extrabold text-orchard-950">
                    {formatINR(selectedProduct.pricePerUnit)}
                  </span>
                  {selectedProduct.originalPricePerUnit > selectedProduct.pricePerUnit && (
                    <span className="text-sm text-orchard-900/45 line-through">
                      {formatINR(selectedProduct.originalPricePerUnit)}
                    </span>
                  )}
                  <span className="text-xs text-orchard-900/60">
                    / {selectedProduct.unitLabel}
                  </span>
                </div>

                <div className="mt-4 space-y-2 border-y border-orchard-100 py-3.5 text-xs text-orchard-900/80">
                  <p>
                    <strong className="text-orchard-950">Mixing Guide:</strong>{" "}
                    {selectedProduct.waterMixGuide}
                  </p>
                  <p>
                    <strong className="text-orchard-950">Best Timing:</strong>{" "}
                    {selectedProduct.applicationTiming}
                  </p>
                  <p>
                    <strong className="text-orchard-950">Pre-Harvest Interval:</strong>{" "}
                    {selectedProduct.preHarvestIntervalDays === 0
                      ? "None (zero waiting days)"
                      : `${selectedProduct.preHarvestIntervalDays} days before harvest`}
                  </p>
                  <p>
                    <strong className="text-orchard-950">Supplier:</strong>{" "}
                    {selectedProduct.sellerName} ({selectedProduct.region})
                  </p>
                </div>

                <ul className="mt-3.5 space-y-1.5 text-xs text-orchard-900/80">
                  {selectedProduct.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orchard-700" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-3 rounded-xl bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-950">
                  {selectedProduct.safetyNote}
                </p>

                <div className="mt-5 flex items-center gap-3">
                  <div className="inline-flex h-11 items-center rounded-xl border border-orchard-200 bg-white">
                    <button
                      type="button"
                      onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="flex h-full w-10 items-center justify-center hover:bg-orchard-50"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[32px] text-center text-sm font-bold tabular-nums">
                      {modalQty}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setModalQty((q) => Math.min(selectedProduct.availableUnits, q + 1))
                      }
                      aria-label="Increase quantity"
                      className="flex h-full w-10 items-center justify-center hover:bg-orchard-50"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      addTreatmentToCart(selectedProduct.id, modalQty);
                      setSelectedProduct(null);
                    }}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-orchard-700 px-5 text-sm font-extrabold text-white transition hover:bg-orchard-800"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart · {formatINR(selectedProduct.pricePerUnit * modalQty)}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
