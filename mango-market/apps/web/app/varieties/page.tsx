"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  FileText,
  FlaskConical,
  Globe2,
  MapPin,
  Search,
  Sprout,
} from "lucide-react";
import {
  ALL_EXOTIC_VARIETY_NAMES,
  ALL_INDIAN_AND_HYBRID_VARIETIES,
  EXOTIC_MANGO_GROUPS,
  HYBRID_MANGO_VARIETIES,
  INDIAN_COMMERCIAL_VARIETIES,
  VARIETY_REFERENCE_PDF,
  type KeepingQuality,
  type MangoVarietyGuideItem,
} from "@/lib/varieties-data";
import { Badge } from "@/components/ui/Badge";
import { ReadInLanguageBar } from "@/components/ui/ReadInLanguageBar";
import { MangoVarietyArt } from "@/components/varieties/MangoVarietyArt";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type CategoryTab = "all" | "indian" | "hybrid" | "exotic";

const KEEPING_BADGE_STYLE: Record<KeepingQuality, string> = {
  Excellent: "border-emerald-300 bg-emerald-50 text-emerald-900",
  Good: "border-orchard-300 bg-orchard-50 text-orchard-900",
  Medium: "border-amber-300 bg-amber-50 text-amber-900",
  Moderate: "border-amber-300 bg-amber-50 text-amber-900",
  Poor: "border-red-200 bg-red-50 text-red-800",
};

function VarietyCard({ item }: { item: MangoVarietyGuideItem }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-orchard-200/80 bg-white shadow-sm transition hover:border-orchard-400">
      {/* Header visual */}
      {item.image ? (
        <div className="relative h-36 w-full overflow-hidden bg-orchard-50">
          <img
            src={item.image}
            alt={`${item.name} mango`}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
            <div className="min-w-0">
              <h3 className="font-display text-lg font-extrabold leading-tight">
                {item.name}
              </h3>
              {item.aliases && item.aliases.length > 0 && (
                <p className="text-[11px] font-semibold text-mango-200">
                  Also known as: {item.aliases.join(", ")}
                </p>
              )}
            </div>
            <Badge tone={item.category === "Hybrid" ? "slate" : "yellow"} className="shrink-0">
              {item.category === "Hybrid" ? "Hybrid" : "Commercial"}
            </Badge>
          </div>
        </div>
      ) : (
        <div className="relative">
          <MangoVarietyArt
            id={item.id}
            name={item.name}
            categoryLabel={item.category === "Hybrid" ? "Hybrid" : "Commercial"}
          />
          {item.aliases && item.aliases.length > 0 && (
            <p className="border-b border-orchard-100 bg-orchard-50/70 px-4 py-1 text-[10px] font-semibold text-orchard-900/70">
              Also known as: {item.aliases.join(", ")}
            </p>
          )}
        </div>
      )}

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-3">
          {/* Purpose + Keeping Quality */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md border border-mango-300 bg-mango-50 px-2 py-0.5 text-[10px] font-bold text-mango-900">
              {item.purpose}
            </span>
            {item.keepingQuality && (
              <span
                className={cn(
                  "rounded-md border px-2 py-0.5 text-[10px] font-bold",
                  KEEPING_BADGE_STYLE[item.keepingQuality]
                )}
              >
                Keeping: {item.keepingQuality}
              </span>
            )}
          </div>

          {/* Hybrid Parentage / Institute */}
          {item.category === "Hybrid" && (item.parentage || item.institute) && (
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-2.5 text-[11px] text-indigo-950">
              {item.parentage && (
                <p className="flex items-center gap-1.5 font-bold">
                  <FlaskConical className="h-3.5 w-3.5 shrink-0 text-indigo-700" />
                  Cross: {item.parentage}
                </p>
              )}
              {item.institute && (
                <p className="mt-0.5 text-indigo-900/80">{item.institute}</p>
              )}
            </div>
          )}

          {/* Metrics pill if available */}
          {item.metrics && (
            <p className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-900">
              {item.metrics}
            </p>
          )}

          {/* States */}
          <p className="flex items-start gap-1.5 text-xs text-orchard-900/75">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orchard-700" />
            <span>
              <strong className="text-orchard-950">States:</strong>{" "}
              {item.states.join(", ")}
            </span>
          </p>

          {/* Description */}
          <p className="text-xs leading-relaxed text-orchard-900/80">
            {item.description}
          </p>

          {/* Key Notes */}
          {item.keyNotes && (
            <p className="flex items-start gap-1.5 rounded-xl border border-amber-200 bg-amber-50/60 px-2.5 py-2 text-[11px] text-amber-950">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>{item.keyNotes}</span>
            </p>
          )}
        </div>

        {/* Action footer */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-orchard-100 pt-3 text-[11px] font-bold">
          <Link
            href="/market-prices"
            className="text-orchard-700 hover:underline whitespace-nowrap"
          >
            Mandi Rates →
          </Link>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1 rounded-lg bg-orchard-50 px-2.5 py-1 text-orchard-900 transition hover:bg-orchard-100 whitespace-nowrap"
          >
            Marketplace
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function VarietiesPage() {
  const { locale } = useI18n();
  const isKn = locale === "kn";

  const [tab, setTab] = useState<CategoryTab>("all");
  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState("all");
  const [keepingFilter, setKeepingFilter] = useState<"all" | KeepingQuality>("all");

  const availableStates = useMemo(() => {
    const set = new Set<string>();
    for (const v of ALL_INDIAN_AND_HYBRID_VARIETIES) {
      for (const s of v.states) set.add(s);
    }
    return [...set].sort();
  }, []);

  const matchesItem = (v: MangoVarietyGuideItem) => {
    if (stateFilter !== "all" && !v.states.includes(stateFilter)) return false;
    if (keepingFilter !== "all" && v.keepingQuality !== keepingFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${v.name} ${(v.aliases ?? []).join(" ")} ${v.states.join(" ")} ${v.purpose} ${v.description} ${v.parentage ?? ""} ${v.institute ?? ""} ${v.keyNotes ?? ""}`
      .toLowerCase()
      .includes(q);
  };

  const filteredIndian = useMemo(
    () => INDIAN_COMMERCIAL_VARIETIES.filter(matchesItem),
    [search, stateFilter, keepingFilter]
  );

  const filteredHybrid = useMemo(
    () => HYBRID_MANGO_VARIETIES.filter(matchesItem),
    [search, stateFilter, keepingFilter]
  );

  const filteredExotic = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (stateFilter !== "all" || keepingFilter !== "all") return [];
    if (!q) return EXOTIC_MANGO_GROUPS;
    return EXOTIC_MANGO_GROUPS.filter((g) =>
      `${g.country} ${g.purpose} ${g.varieties.join(" ")}`.toLowerCase().includes(q)
    );
  }, [search, stateFilter, keepingFilter]);

  const showIndian = tab === "all" || tab === "indian";
  const showHybrid = tab === "all" || tab === "hybrid";
  const showExotic = tab === "all" || tab === "exotic";

  const voiceSummary = `Mango varieties reference guide: ${INDIAN_COMMERCIAL_VARIETIES.length} Indian commercial varieties including Alphonso, Bangalora Totapuri, Banganapalli, Dashehari, Kesar, Langra, Neelum, and Himsagar; ${HYBRID_MANGO_VARIETIES.length} hybrid varieties including Malika, Amrapali, Ratna, Sindhu, Arka Aruna, and Arka Neelkiran; plus ${EXOTIC_MANGO_GROUPS.length} exotic regions including Pakistan, Brazil, USA, and West Indies.`;

  return (
    <div className="container-app py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-orchard-200/70 pb-6 md:flex-row md:items-end">
        <div>
          <Badge tone="green" className="mb-2">
            <BookOpen className="h-3 w-3" />
            {isKn
              ? "ಮಾವಿನ ತಳಿಗಳ ಕೈಪಿಡಿ"
              : "COMPLETE REFERENCE · Indian, Hybrid & Exotic Cultivars"}
          </Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-orchard-900 sm:text-4xl">
            {isKn ? "ಮಾವಿನ ತಳಿಗಳ ಸಂಪೂರ್ಣ ಮಾಹಿತಿ" : "Mango Varieties Guide"}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-orchard-900/65">
            {isKn
              ? "ಭಾರತದ ವಾಣಿಜ್ಯ ತಳಿಗಳು, ಸಂಕರ (ಹೈಬ್ರಿಡ್) ತಳಿಗಳು ಮತ್ತು ವಿದೇಶಿ ತಳಿಗಳ ರಾಜ್ಯ, ಬಳಕೆ, ಸಂಗ್ರಹ ಸಾಮರ್ಥ್ಯ ಮತ್ತು ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ಪರಿಶೀಲಿಸಿ."
              : "Explore 17 Indian commercial cultivars, 6 research-institute hybrids (IARI, Konkan Krishi Vidyapith, IIHR Bangalore), and 4 exotic mango regions."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={VARIETY_REFERENCE_PDF}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary h-9 text-xs whitespace-nowrap"
          >
            <FileText className="h-3.5 w-3.5" />
            Open Source PDF
          </a>
          <Link
            href="/market-prices"
            className="btn-primary h-9 text-xs whitespace-nowrap"
          >
            Check Mandi Rates
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Audio Summary */}
      <ReadInLanguageBar
        className="mt-4"
        compact
        title={isKn ? "ಮಾವಿನ ತಳಿಗಳ ಸಾರಾಂಶ" : "Mango Varieties Audio Summary"}
        readText={voiceSummary}
      />

      {/* KPI Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-mango-200 bg-mango-50/60 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-mango-800">
            Indian Commercial
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-orchard-950 tabular-nums">
            {INDIAN_COMMERCIAL_VARIETIES.length}
          </p>
          <p className="text-xs text-orchard-900/60">Regional &amp; export cultivars</p>
        </div>
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-800">
            Hybrid Varieties
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-indigo-950 tabular-nums">
            {HYBRID_MANGO_VARIETIES.length}
          </p>
          <p className="text-xs text-indigo-900/70">IARI · KKV · IIHR Bangalore</p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-sky-800">
            Exotic Regions
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-sky-950 tabular-nums">
            {EXOTIC_MANGO_GROUPS.length}
          </p>
          <p className="text-xs text-sky-900/70">Pakistan, Brazil, USA, West Indies</p>
        </div>
        <div className="rounded-2xl border border-orchard-200 bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-orchard-700/75">
            Exotic Cultivars
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-orchard-950 tabular-nums">
            {ALL_EXOTIC_VARIETY_NAMES.length}
          </p>
          <p className="text-xs text-orchard-900/60">Table &amp; processing lines</p>
        </div>
      </div>

      {/* Category Tabs + Filters */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-orchard-200 bg-orchard-50/60 p-1">
          {(
            [
              ["all", "All Varieties"],
              ["indian", `Indian Commercial (${INDIAN_COMMERCIAL_VARIETIES.length})`],
              ["hybrid", `Hybrids (${HYBRID_MANGO_VARIETIES.length})`],
              ["exotic", `Exotic (${EXOTIC_MANGO_GROUPS.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition",
                tab === id
                  ? "bg-orchard-700 text-white shadow-sm"
                  : "text-orchard-800 hover:bg-white"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-700/60" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search variety, alias, institute..."
              className="input h-9 pl-9 text-xs"
            />
          </div>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="input h-9 w-auto min-w-[145px] text-xs"
          >
            <option value="all">All states</option>
            {availableStates.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={keepingFilter}
            onChange={(e) =>
              setKeepingFilter(e.target.value as "all" | KeepingQuality)
            }
            className="input h-9 w-auto min-w-[150px] text-xs"
          >
            <option value="all">All keeping quality</option>
            <option value="Excellent">Excellent</option>
            <option value="Good">Good</option>
            <option value="Medium">Medium</option>
            <option value="Moderate">Moderate</option>
            <option value="Poor">Poor</option>
          </select>
        </div>
      </div>

      {/* Indian Commercial Varieties */}
      {showIndian && (
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-orchard-950">
              <Sprout className="h-5 w-5 text-orchard-700" />
              Indian Commercial Varieties ({filteredIndian.length})
            </h2>
          </div>
          {filteredIndian.length === 0 ? (
            <div className="rounded-2xl border border-orchard-100 bg-white p-8 text-center text-xs text-orchard-900/55">
              No Indian commercial varieties match your current filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredIndian.map((item) => (
                <VarietyCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Hybrid Varieties */}
      {showHybrid && (
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-orchard-950">
                <FlaskConical className="h-5 w-5 text-indigo-700" />
                Hybrid Varieties ({filteredHybrid.length})
              </h2>
              <p className="text-xs text-orchard-900/60">
                Developed by IARI (New Delhi), Konkan Krishi Vidyapith (Maharashtra), and IIHR
                (Bangalore).
              </p>
            </div>
          </div>
          {filteredHybrid.length === 0 ? (
            <div className="rounded-2xl border border-orchard-100 bg-white p-8 text-center text-xs text-orchard-900/55">
              No hybrid varieties match your current filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredHybrid.map((item) => (
                <VarietyCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Exotic Varieties */}
      {showExotic && (
        <section className="mt-10">
          <div className="mb-4">
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-orchard-950">
              <Globe2 className="h-5 w-5 text-sky-700" />
              Exotic Varieties ({filteredExotic.length} Regions)
            </h2>
            <p className="text-xs text-orchard-900/60">
              Notable international table and processing mango cultivars from the reference sheet.
            </p>
          </div>
          {filteredExotic.length === 0 ? (
            <div className="rounded-2xl border border-orchard-100 bg-white p-8 text-center text-xs text-orchard-900/55">
              Exotic regions are hidden while state or keeping-quality filters are active.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filteredExotic.map((group) => (
                <div
                  key={group.id}
                  className={cn(
                    "overflow-hidden rounded-2xl border",
                    group.accentClass
                  )}
                >
                  <MangoVarietyArt id={group.id} name={group.country} compact />
                  <div className="p-5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-orchard-800/70">
                      Region
                    </p>
                    <h3 className="mt-0.5 font-display text-lg font-extrabold text-orchard-950">
                      {group.country}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-orchard-900/70">
                      {group.purpose}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {group.varieties.map((name) => (
                        <span
                          key={name}
                          className="rounded-lg border border-black/10 bg-white px-2.5 py-1 text-xs font-bold text-orchard-900 shadow-sm"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
