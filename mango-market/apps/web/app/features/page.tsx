"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bell,
  Calculator,
  CalendarCheck,
  Camera,
  Clock,
  Droplets,
  Leaf,
  Package,
  Search,
  Sparkles,
  SunMedium,
  Truck,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ReadInLanguageBar } from "@/components/ui/ReadInLanguageBar";
import { useI18n } from "@/lib/i18n";
import { getFeaturesHubPack } from "@/lib/i18n/features-hub";
import { useStore } from "@/lib/store";
import { MANGO_DISEASES } from "@/lib/crop-care-data";
import { cn } from "@/lib/utils";

type AudienceFilter = "all" | "farmers" | "buyers" | "b2b";

interface FeatureCard {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  audience: Exclude<AudienceFilter, "all">;
  audienceLabel: string;
  href: string;
  ctaLabel: string;
  secondaryHref: string;
  secondaryLabel: string;
  liveStat: string;
  icon: typeof Camera;
  accent: string;
  keywords: string;
}

export default function SmartFeaturesDashboardPage() {
  const { marketPrices, priceAlerts, treatmentLiquids, treatmentCart } = useStore();
  const { locale, meta } = useI18n();
  const pack = getFeaturesHubPack(locale);

  const [filter, setFilter] = useState<AudienceFilter>("all");
  const [search, setSearch] = useState("");
  const [calendarDoneCount, setCalendarDoneCount] = useState(0);
  const [activeSubCount, setActiveSubCount] = useState(0);
  const [quoteCount, setQuoteCount] = useState(0);

  useEffect(() => {
    try {
      const calRaw = window.localStorage.getItem("mango-market-care-calendar-v1");
      if (calRaw) {
        const parsed = JSON.parse(calRaw) as Record<string, boolean>;
        setCalendarDoneCount(Object.values(parsed).filter(Boolean).length);
      }
    } catch {
      // ignore storage errors
    }

    try {
      const subRaw = window.localStorage.getItem("mango-market-box-subscriptions-v1");
      if (subRaw) {
        const parsed = JSON.parse(subRaw) as { status?: string }[];
        if (Array.isArray(parsed)) {
          setActiveSubCount(parsed.filter((s) => s.status === "Active").length);
        }
      }
    } catch {
      // ignore storage errors
    }

    try {
      const quoteRaw = window.localStorage.getItem("mango-market-wholesale-quotes-v1");
      if (quoteRaw) {
        const parsed = JSON.parse(quoteRaw) as unknown[];
        if (Array.isArray(parsed)) setQuoteCount(parsed.length);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const activeAlertsCount = priceAlerts.filter((a) => a.active).length;

  const features: FeatureCard[] = useMemo(
    () => [
      {
        id: "scanner",
        title: pack.features.scanner.title,
        subtitle: pack.features.scanner.subtitle,
        description: pack.features.scanner.description,
        audience: "farmers",
        audienceLabel: pack.filterFarmers,
        href: "/crop-care#scanner",
        ctaLabel: pack.features.scanner.cta,
        secondaryHref: "/crop-care#organic",
        secondaryLabel: pack.features.scanner.secondary,
        liveStat: `${MANGO_DISEASES.length} · ${treatmentLiquids.length}`,
        icon: Camera,
        accent: "from-orchard-600 to-emerald-800 text-white",
        keywords: "ai leaf disease photo scanner camera diagnose fungus anthracnose organic liquid",
      },
      {
        id: "calendar",
        title: pack.features.calendar.title,
        subtitle: pack.features.calendar.subtitle,
        description: pack.features.calendar.description,
        audience: "farmers",
        audienceLabel: pack.filterFarmers,
        href: "/crop-care#calendar",
        ctaLabel: pack.features.calendar.cta,
        secondaryHref: "/crop-care#calculator",
        secondaryLabel: pack.features.calendar.secondary,
        liveStat: `${pack.kpiTasks}: ${calendarDoneCount}`,
        icon: Clock,
        accent: "from-teal-600 to-orchard-800 text-white",
        keywords: "seasonal spray care calendar checklist schedule month orchard liquid",
      },
      {
        id: "profit",
        title: pack.features.profit.title,
        subtitle: pack.features.profit.subtitle,
        description: pack.features.profit.description,
        audience: "farmers",
        audienceLabel: pack.filterFarmers,
        href: "/tools",
        ctaLabel: pack.features.profit.cta,
        secondaryHref: "/market-prices",
        secondaryLabel: pack.features.profit.secondary,
        liveStat: `${marketPrices.length}`,
        icon: Calculator,
        accent: "from-mango-400 to-saffron-500 text-orchard-950",
        keywords: "farm profit harvest calculator revenue cost margin yield chart mandi",
      },
      {
        id: "ripeness-subs",
        title: pack.features.ripenessSubs.title,
        subtitle: pack.features.ripenessSubs.subtitle,
        description: pack.features.ripenessSubs.description,
        audience: "buyers",
        audienceLabel: pack.filterBuyers,
        href: "/tools#subscriptions",
        ctaLabel: pack.features.ripenessSubs.cta,
        secondaryHref: "/tools#ripeness",
        secondaryLabel: pack.features.ripenessSubs.secondary,
        liveStat: `${pack.kpiSubs}: ${activeSubCount}`,
        icon: SunMedium,
        accent: "from-amber-400 to-orange-500 text-orchard-950",
        keywords: "ripeness storage guide weekly box subscription recurring delivery plan",
      },
      {
        id: "voice-humidity",
        title: pack.features.voiceHumidity.title,
        subtitle: pack.features.voiceHumidity.subtitle,
        description: pack.features.voiceHumidity.description,
        audience: "b2b",
        audienceLabel: pack.filterB2b,
        href: "/market-prices#humidity-risk",
        ctaLabel: pack.features.voiceHumidity.cta,
        secondaryHref: "/ai-studio",
        secondaryLabel: pack.features.voiceHumidity.secondary,
        liveStat: `${pack.kpiAlerts}: ${activeAlertsCount}`,
        icon: Bell,
        accent: "from-sky-600 to-indigo-800 text-white",
        keywords: "voice mandi price alert humidity fungal outbreak risk weather mango mitr",
      },
      {
        id: "wholesale",
        title: pack.features.wholesale.title,
        subtitle: pack.features.wholesale.subtitle,
        description: pack.features.wholesale.description,
        audience: "b2b",
        audienceLabel: pack.filterB2b,
        href: "/wholesale",
        ctaLabel: pack.features.wholesale.cta,
        secondaryHref: "/exports",
        secondaryLabel: pack.features.wholesale.secondary,
        liveStat: `${pack.kpiQuotes}: ${quoteCount}`,
        icon: Truck,
        accent: "from-orchard-800 to-orchard-950 text-white",
        keywords: "wholesale bulk quote sample box b2b freight restaurant exporter cold chain",
      },
    ],
    [
      activeAlertsCount,
      activeSubCount,
      calendarDoneCount,
      marketPrices.length,
      pack,
      quoteCount,
      treatmentLiquids.length,
    ]
  );

  const visibleFeatures = useMemo(() => {
    const q = search.trim().toLowerCase();
    return features.filter((f) => {
      if (filter !== "all" && f.audience !== filter) return false;
      if (!q) return true;
      return (
        f.title.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.keywords.includes(q)
      );
    });
  }, [features, filter, search]);

  const hubReadSummary = [
    `${pack.heroTitle}. ${pack.heroSubtitle}`,
    ...features.map((f, i) => `${i + 1}. ${f.title}: ${f.description}`),
  ].join(" ");

  return (
    <DashboardShell
      roleLabel={pack.roleLabel}
      title={pack.heroTitle}
      subtitle={pack.heroSubtitle}
      actions={
        <div className="flex flex-wrap gap-2">
          <Link href="/crop-care#scanner" className="btn-mango text-xs">
            <Camera className="h-4 w-4" />
            {pack.features.scanner.cta}
          </Link>
          <Link
            href="/wholesale"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3.5 text-xs font-bold text-white transition hover:bg-white/25"
          >
            <Package className="h-4 w-4 text-mango-200" />
            {pack.features.wholesale.cta}
          </Link>
        </div>
      }
    >
      {/* 23-Language Selector + Read Aloud + Simple Explain Bar */}
      <ReadInLanguageBar
        title={pack.heroTitle}
        readText={hubReadSummary}
        nativeText={hubReadSummary}
      />

      <div dir={meta.dir} className="space-y-6">
        {/* Live Summary Strip */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Link
            href="/market-prices"
            className="rounded-2xl border border-mango-200/80 bg-white p-4 shadow-soft transition hover:border-mango-400"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-orchard-900/60">
              <span className="truncate">{pack.kpiAlerts}</span>
              <Bell className="h-4 w-4 shrink-0 text-mango-700" />
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold text-orchard-950 tabular-nums">
              {activeAlertsCount}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-orchard-900/55">{pack.kpiAlertsHint}</p>
          </Link>

          <Link
            href="/crop-care#calendar"
            className="rounded-2xl border border-mango-200/80 bg-white p-4 shadow-soft transition hover:border-mango-400"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-orchard-900/60">
              <span className="truncate">{pack.kpiTasks}</span>
              <Droplets className="h-4 w-4 shrink-0 text-orchard-700" />
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold text-orchard-950 tabular-nums">
              {calendarDoneCount}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-orchard-900/55">
              {pack.kpiTasksHint} ({treatmentCart.length})
            </p>
          </Link>

          <Link
            href="/tools#subscriptions"
            className="rounded-2xl border border-mango-200/80 bg-white p-4 shadow-soft transition hover:border-mango-400"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-orchard-900/60">
              <span className="truncate">{pack.kpiSubs}</span>
              <CalendarCheck className="h-4 w-4 shrink-0 text-amber-600" />
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold text-orchard-950 tabular-nums">
              {activeSubCount}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-orchard-900/55">{pack.kpiSubsHint}</p>
          </Link>

          <Link
            href="/wholesale"
            className="rounded-2xl border border-mango-200/80 bg-white p-4 shadow-soft transition hover:border-mango-400"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-orchard-900/60">
              <span className="truncate">{pack.kpiQuotes}</span>
              <Truck className="h-4 w-4 shrink-0 text-orchard-800" />
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold text-orchard-950 tabular-nums">
              {quoteCount}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-orchard-900/55">{pack.kpiQuotesHint}</p>
          </Link>
        </section>

        {/* Filter & Instant Search Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex w-full flex-wrap gap-1 rounded-xl bg-orchard-100/70 p-1 sm:w-auto">
            {(
              [
                { id: "all", label: pack.filterAll },
                { id: "farmers", label: pack.filterFarmers },
                { id: "buyers", label: pack.filterBuyers },
                { id: "b2b", label: pack.filterB2b },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "flex-1 rounded-lg px-3.5 py-2 text-xs font-bold transition whitespace-nowrap sm:flex-none",
                  filter === tab.id
                    ? "bg-white text-orchard-950 shadow-sm"
                    : "text-orchard-900/70 hover:text-orchard-950"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-700/60" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={pack.searchPlaceholder}
              className="input pl-9"
            />
          </div>
        </div>

        {/* 6 Feature Cards Grid */}
        {visibleFeatures.length === 0 ? (
          <div className="rounded-3xl border border-mango-200 bg-white p-10 text-center">
            <p className="font-display text-lg font-bold text-orchard-950">
              {pack.filterAll}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
              className="btn-secondary mt-4 text-xs"
            >
              {pack.filterAll}
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleFeatures.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <article
                  key={feat.id}
                  className="flex flex-col justify-between overflow-hidden rounded-3xl border border-mango-200/80 bg-white p-6 shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-mango-400 hover:shadow-card"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={cn(
                          "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br shadow-sm",
                          feat.accent
                        )}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="text-[11px] font-bold text-orchard-900/50 tabular-nums">
                        0{idx + 1} · {feat.audienceLabel}
                      </span>
                    </div>

                    <p className="mt-4 text-xs font-bold text-mango-700">{feat.subtitle}</p>
                    <h2 className="mt-0.5 font-display text-xl font-extrabold leading-snug text-orchard-950">
                      {feat.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-orchard-900/70">
                      {feat.description}
                    </p>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-orchard-100 pt-4">
                    <p className="text-xs font-semibold text-orchard-800 tabular-nums">
                      {feat.liveStat}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link href={feat.href} className="btn-primary px-4 py-2 text-xs">
                        {feat.ctaLabel}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={feat.secondaryHref}
                        className="text-xs font-bold text-orchard-700 underline-offset-4 hover:underline"
                      >
                        {feat.secondaryLabel}
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Helpful Shortcuts Strip */}
        <section className="flex flex-col justify-between gap-4 rounded-3xl border border-orchard-200 bg-gradient-to-r from-orchard-50 via-white to-mango-50/70 p-6 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-orchard-800">
              <Sparkles className="h-3.5 w-3.5 text-mango-600" />
              {pack.voiceTipTitle}
            </p>
            <h3 className="mt-1 font-display text-lg font-extrabold text-orchard-950">
              {pack.voiceTipHeading}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-orchard-900/70 sm:text-sm">
              {pack.voiceTipBody}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href="/crop-care#organic" className="btn-secondary text-xs whitespace-nowrap">
              <Leaf className="h-3.5 w-3.5" />
              {pack.organicStoreLabel}
            </Link>
            <Link href="/ai-studio" className="btn-primary text-xs whitespace-nowrap">
              {pack.openAiStudioLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
