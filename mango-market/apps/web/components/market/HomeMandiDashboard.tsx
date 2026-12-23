"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Globe2,
  MapPin,
  Search,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { MarketPriceRecord } from "@/lib/types";
import {
  getKolarMandis,
  getStateMandiSummaries,
  MANDI_STATUS_STYLE,
  TRADE_TYPE_STYLE,
  type TradeType,
} from "@/lib/mandi-data";
import { useI18n } from "@/lib/i18n";
import { Badge } from "@/components/ui/Badge";
import { cn, formatINR } from "@/lib/utils";

type DashboardTab = "kolar" | "rising" | "trade" | "states";

interface HomeMandiDashboardProps {
  records: MarketPriceRecord[];
}

export function HomeMandiDashboard({ records }: HomeMandiDashboardProps) {
  const { locale } = useI18n();
  const isKn = locale === "kn";

  const [tab, setTab] = useState<DashboardTab>("kolar");
  const [unit, setUnit] = useState<"kg" | "quintal">("kg");
  const [search, setSearch] = useState("");
  const [pickedState, setPickedState] = useState<string | null>(null);

  const factor = unit === "kg" ? 1 / 100 : 1;
  const unitLabel = unit === "kg" ? "kg" : "qtl";

  const kolarMandis = useMemo(() => getKolarMandis(records), [records]);
  const kolarYardCount = useMemo(
    () => new Set(kolarMandis.map((m) => m.market)).size,
    [kolarMandis]
  );
  const stateSummaries = useMemo(() => getStateMandiSummaries(records), [records]);

  const metrics = useMemo(() => {
    const rising = records.filter(
      (r) => r.modalPricePerQuintal > r.previousModalPerQuintal
    ).length;
    const falling = records.filter(
      (r) => r.modalPricePerQuintal < r.previousModalPerQuintal
    ).length;
    const exportCount = records.filter(
      (r) => r.tradeType === "Export Hub" || r.tradeType === "Export & Import"
    ).length;
    const importCount = records.filter(
      (r) => r.tradeType === "Import Hub" || r.tradeType === "Export & Import"
    ).length;
    const totalArrivals = records.reduce(
      (sum, r) => sum + (r.arrivalTonnes ?? 0),
      0
    );
    return { rising, falling, exportCount, importCount, totalArrivals };
  }, [records]);

  const visibleMandis = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matchesSearch = (mp: MarketPriceRecord) => {
      if (!q) return true;
      return `${mp.market} ${mp.taluk ?? ""} ${mp.district} ${mp.state} ${mp.variety} ${mp.apmcCode ?? ""} ${mp.tradeType ?? ""} ${mp.exportDestinations ?? ""} ${mp.importFrom ?? ""}`
        .toLowerCase()
        .includes(q);
    };

    if (pickedState) {
      return records
        .filter((r) => r.state === pickedState && matchesSearch(r))
        .slice(0, 10);
    }

    if (tab === "kolar") {
      return kolarMandis.filter(matchesSearch).slice(0, 8);
    }

    if (tab === "rising") {
      return [...records]
        .filter(matchesSearch)
        .filter((r) => r.previousModalPerQuintal > 0)
        .sort((a, b) => {
          const pctA =
            (a.modalPricePerQuintal - a.previousModalPerQuintal) /
            a.previousModalPerQuintal;
          const pctB =
            (b.modalPricePerQuintal - b.previousModalPerQuintal) /
            b.previousModalPerQuintal;
          return pctB - pctA;
        })
        .slice(0, 8);
    }

    if (tab === "trade") {
      return records
        .filter(
          (r) =>
            (r.tradeType === "Export Hub" ||
              r.tradeType === "Export & Import" ||
              r.tradeType === "Import Hub") &&
            matchesSearch(r)
        )
        .slice(0, 8);
    }

    return [];
  }, [records, kolarMandis, tab, search, pickedState]);

  const visibleStates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stateSummaries
      .filter((s) => !q || `${s.state} ${s.region} ${s.topVariety}`.toLowerCase().includes(q))
      .slice(0, 12);
  }, [stateSummaries, search]);

  return (
    <section
      id="mandi-rate-dashboard"
      className="container-app py-6"
      aria-label="Mandi Rate Dashboard"
    >
      <div className="overflow-hidden rounded-3xl border-2 border-orchard-200/90 bg-white shadow-soft">
        {/* Top Banner Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-orchard-100 bg-gradient-to-r from-orchard-50 via-white to-mango-50/70 px-5 py-5 sm:flex-row sm:items-end sm:px-6">
          <div>
            <Badge tone="yellow" className="mb-2">
              {isKn
                ? "ಮಂಡಿ ದರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ · ಕೋಲಾರ ಮೊದಲು"
                : "SEPARATE MANDI DASHBOARD · DEMO SAMPLE DATA"}
            </Badge>
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-orchard-950 sm:text-2xl">
              <BarChart3 className="h-5 w-5 text-orchard-700" />
              {isKn
                ? "ಮಾವಿನ ಮಂಡಿ ದರ & ವ್ಯಾಪಾರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್"
                : "Mango Mandi Rate Dashboard"}
            </h2>
            <p className="mt-1 text-xs text-orchard-900/65 sm:text-sm">
              {isKn
                ? "ಕೋಲಾರ ಜಿಲ್ಲೆಯ ಎಲ್ಲಾ ಮಂಡಿಗಳು ಮೊದಲು, ಜೊತೆಗೆ ಭಾರತದ 31 ರಾಜ್ಯಗಳ ಬೆಲೆ, ಸ್ಥಿತಿ ಮತ್ತು ರಫ್ತು/ಆಮದು ವಿವರ."
                : "Kolar District yards listed first, plus live-style sample rates, market status, and export/import hubs across all 31 Indian states & UTs."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex overflow-hidden rounded-xl border border-orchard-200 bg-white">
              <button
                type="button"
                onClick={() => setUnit("kg")}
                className={cn(
                  "px-3 py-1.5 text-xs font-bold transition",
                  unit === "kg"
                    ? "bg-orchard-700 text-white"
                    : "text-orchard-800 hover:bg-orchard-50"
                )}
              >
                ₹/kg
              </button>
              <button
                type="button"
                onClick={() => setUnit("quintal")}
                className={cn(
                  "px-3 py-1.5 text-xs font-bold transition",
                  unit === "quintal"
                    ? "bg-orchard-700 text-white"
                    : "text-orchard-800 hover:bg-orchard-50"
                )}
              >
                ₹/qtl
              </button>
            </div>
            <Link
              href="/market-prices"
              className="btn-primary h-9 whitespace-nowrap text-xs"
            >
              Open Full Board
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Dashboard Body */}
        <div className="p-5 sm:p-6">
          {/* 4 KPI Strip */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-orchard-200 bg-orchard-50/50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-orchard-700">
                Kolar Yards (First)
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-orchard-950 tabular-nums">
                {kolarYardCount}
              </p>
              <p className="text-[11px] text-orchard-900/60">
                {kolarMandis.length} variety rates
              </p>
            </div>

            <div className="rounded-2xl border border-mango-200 bg-mango-50/50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-mango-800">
                All-India Coverage
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-orchard-950 tabular-nums">
                {stateSummaries.length} States
              </p>
              <p className="text-[11px] text-orchard-900/60 tabular-nums">
                {records.length} mandis · {metrics.totalArrivals.toLocaleString("en-IN")} t/day
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                Rising / Falling
              </p>
              <div className="mt-1 flex items-baseline gap-2 font-display text-2xl font-extrabold tabular-nums">
                <span className="inline-flex items-center gap-0.5 text-emerald-800">
                  <TrendingUp className="h-4 w-4" />
                  {metrics.rising}
                </span>
                <span className="text-sm text-orchard-900/30">/</span>
                <span className="inline-flex items-center gap-0.5 text-red-700">
                  <TrendingDown className="h-4 w-4" />
                  {metrics.falling}
                </span>
              </div>
              <p className="text-[11px] text-emerald-900/65">
                vs. previous modal rate
              </p>
            </div>

            <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-900">
                Export / Import Hubs
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold text-sky-950 tabular-nums">
                {metrics.exportCount} / {metrics.importCount}
              </p>
              <p className="text-[11px] text-sky-900/70">
                APEDA &amp; trade gateways
              </p>
            </div>
          </div>

          {/* Controls: Segmented Tabs + Quick Search */}
          <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-orchard-200 bg-orchard-50/60 p-1">
              {(
                [
                  ["kolar", `Kolar District (${kolarMandis.length})`],
                  ["rising", "Top Rising"],
                  ["trade", "Export & Import"],
                  ["states", `All States (${stateSummaries.length})`],
                ] as const
              ).map(([id, label]) => {
                const active = !pickedState && tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setPickedState(null);
                      setTab(id);
                    }}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition",
                      active
                        ? "bg-orchard-700 text-white shadow-sm"
                        : "text-orchard-800 hover:bg-white"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {pickedState && (
                <button
                  type="button"
                  onClick={() => setPickedState(null)}
                  className="shrink-0 rounded-lg border border-orchard-300 bg-orchard-50 px-2.5 py-1.5 text-xs font-bold text-orchard-900 hover:bg-orchard-100"
                >
                  {pickedState} ×
                </button>
              )}
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-orchard-700/60" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search mandi, variety, state..."
                  className="input h-9 pl-8 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Content Grid */}
          {!pickedState && tab === "states" ? (
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {visibleStates.map((st) => {
                const stStyle = MANDI_STATUS_STYLE[st.dominantStatus];
                const up = st.avgDeltaPct >= 0;
                return (
                  <button
                    key={st.state}
                    type="button"
                    onClick={() => setPickedState(st.state)}
                    className="rounded-2xl border border-orchard-200/80 bg-white p-3.5 text-left transition hover:border-orchard-400 hover:bg-orchard-50/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-orchard-950">
                          {st.state}
                        </p>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-orchard-900/50">
                          {st.region} · {st.mandiCount}{" "}
                          {st.mandiCount === 1 ? "mandi" : "mandis"}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "mt-1 h-2.5 w-2.5 shrink-0 rounded-full",
                          stStyle.dotClass
                        )}
                      />
                    </div>
                    <div className="mt-2 flex items-baseline justify-between tabular-nums">
                      <p className="font-display text-base font-extrabold text-orchard-900">
                        {formatINR(Math.round(st.avgModalPerQuintal * factor))}
                        <span className="text-[10px] font-semibold text-orchard-900/50">
                          /{unitLabel}
                        </span>
                      </p>
                      <span
                        className={cn(
                          "text-[11px] font-bold",
                          up ? "text-emerald-700" : "text-red-600"
                        )}
                      >
                        {up ? "+" : ""}
                        {st.avgDeltaPct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-orchard-900/55">
                      <span>Top: {st.topVariety}</span>
                      <span className="tabular-nums">{st.totalArrivalsTonnes} t/day</span>
                    </div>
                  </button>
                );
              })}
              {visibleStates.length === 0 && (
                <p className="col-span-full py-6 text-center text-xs text-orchard-900/55">
                  No states match &ldquo;{search}&rdquo;.
                </p>
              )}
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-2xl border border-orchard-100">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-orchard-100 bg-orchard-50/70 text-[10px] font-bold uppercase tracking-wider text-orchard-800">
                  <tr>
                    <th className="px-4 py-2.5">Mandi / Location</th>
                    <th className="px-4 py-2.5">Variety</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Export / Import</th>
                    <th className="px-4 py-2.5 text-right">Range</th>
                    <th className="px-4 py-2.5 text-right">Modal</th>
                    <th className="px-4 py-2.5 text-right">Change</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-orchard-50 bg-white">
                  {visibleMandis.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-8 text-center text-xs text-orchard-900/55"
                      >
                        No mandi records match your filter.
                      </td>
                    </tr>
                  ) : (
                    visibleMandis.map((mp) => {
                      const deltaQ =
                        mp.modalPricePerQuintal - mp.previousModalPerQuintal;
                      const deltaPct =
                        mp.previousModalPerQuintal > 0
                          ? (deltaQ / mp.previousModalPerQuintal) * 100
                          : 0;
                      const up = deltaQ >= 0;
                      const stStyle = MANDI_STATUS_STYLE[mp.mandiStatus ?? "Open"];
                      const tradeType: TradeType = mp.tradeType ?? "Domestic";
                      const trStyle = TRADE_TYPE_STYLE[tradeType];
                      return (
                        <tr key={mp.id} className="hover:bg-orchard-50/40">
                          <td className="px-4 py-3">
                            <p className="flex items-center gap-1.5 font-bold text-orchard-950">
                              <MapPin className="h-3 w-3 shrink-0 text-orchard-600" />
                              {mp.market}
                            </p>
                            <p className="mt-0.5 text-[11px] text-orchard-900/55">
                              {mp.taluk ? `${mp.taluk}, ` : ""}
                              {mp.district}, {mp.state}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <Badge tone="yellow">{mp.variety}</Badge>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap",
                                stStyle.badgeClass
                              )}
                            >
                              <span
                                className={cn(
                                  "h-1.5 w-1.5 rounded-full",
                                  stStyle.dotClass
                                )}
                              />
                              {stStyle.label}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap",
                                trStyle.badgeClass
                              )}
                            >
                              <Globe2 className="h-2.5 w-2.5" />
                              {mp.exportStatus ?? trStyle.shortLabel}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right text-[11px] text-orchard-900/65 tabular-nums whitespace-nowrap">
                            {formatINR(Math.round(mp.minPricePerQuintal * factor))} –{" "}
                            {formatINR(Math.round(mp.maxPricePerQuintal * factor))}
                          </td>
                          <td className="px-4 py-3 text-right font-display text-sm font-extrabold text-orchard-950 tabular-nums whitespace-nowrap">
                            {formatINR(Math.round(mp.modalPricePerQuintal * factor))}
                            <span className="text-[10px] font-semibold text-orchard-900/50">
                              /{unitLabel}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums">
                            <span
                              className={cn(
                                "inline-flex items-center gap-0.5 rounded-md px-2 py-0.5 text-[10px] font-bold whitespace-nowrap",
                                up
                                  ? "bg-emerald-50 text-emerald-800"
                                  : "bg-red-50 text-red-700"
                              )}
                            >
                              {up ? (
                                <ArrowUpRight className="h-3 w-3" />
                              ) : (
                                <ArrowDownRight className="h-3 w-3" />
                              )}
                              {up ? "+" : ""}
                              {deltaPct.toFixed(1)}%
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Footer Provenance & Quick Links */}
          <div className="mt-4 flex flex-col justify-between gap-2 border-t border-orchard-100 pt-3 text-[11px] text-orchard-900/55 sm:flex-row sm:items-center">
            <p>
              Sample data formatted after AGMARKNET / e-NAM / APEDA schemas (not live government
              feeds). Kept separate from orchard asking prices.
            </p>
            <div className="flex flex-wrap items-center gap-3 font-bold text-orchard-800">
              <Link href="/market-prices" className="hover:underline whitespace-nowrap">
                All {records.length} Mandis &amp; CSV Import/Export →
              </Link>
              <Link href="/dashboard/farmer" className="hover:underline whitespace-nowrap">
                Farmer Dashboard →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
