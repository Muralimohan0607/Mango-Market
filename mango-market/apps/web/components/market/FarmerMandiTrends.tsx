"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BellPlus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MangoListing, MarketPriceRecord } from "@/lib/types";
import { cn, formatINR } from "@/lib/utils";

interface EnrichedMandiRow extends MarketPriceRecord {
  deltaQuintal: number;
  deltaKg: number;
  deltaPct: number;
  isUp: boolean;
  modalKg: number;
  prevModalKg: number;
  minKg: number;
  maxKg: number;
}

export function enrichMarketPrices(records: MarketPriceRecord[]): EnrichedMandiRow[] {
  return records.map((mp) => {
    const deltaQuintal = mp.modalPricePerQuintal - mp.previousModalPerQuintal;
    const deltaKg = deltaQuintal / 100;
    const deltaPct =
      mp.previousModalPerQuintal > 0
        ? (deltaQuintal / mp.previousModalPerQuintal) * 100
        : 0;
    return {
      ...mp,
      deltaQuintal,
      deltaKg,
      deltaPct,
      isUp: deltaQuintal >= 0,
      modalKg: Math.round(mp.modalPricePerQuintal / 100),
      prevModalKg: Math.round(mp.previousModalPerQuintal / 100),
      minKg: Math.round(mp.minPricePerQuintal / 100),
      maxKg: Math.round(mp.maxPricePerQuintal / 100),
    };
  });
}

export function FarmerMandiTrends({
  records,
  farmerListings,
  unit,
  onQuickAlert,
  compact = false,
}: {
  records: MarketPriceRecord[];
  farmerListings?: MangoListing[];
  unit: "kg" | "quintal";
  onQuickAlert?: (record: MarketPriceRecord) => void;
  compact?: boolean;
}) {
  const [chartMode, setChartMode] = useState<"pct" | "amount">("pct");

  const rows = useMemo(() => enrichMarketPrices(records), [records]);

  const risers = useMemo(
    () =>
      rows
        .filter((r) => r.deltaQuintal > 0)
        .sort((a, b) => b.deltaPct - a.deltaPct),
    [rows]
  );

  const fallers = useMemo(
    () =>
      rows
        .filter((r) => r.deltaQuintal < 0)
        .sort((a, b) => a.deltaPct - b.deltaPct),
    [rows]
  );

  const avgRisePct = risers.length
    ? risers.reduce((s, r) => s + r.deltaPct, 0) / risers.length
    : 0;
  const avgFallPct = fallers.length
    ? fallers.reduce((s, r) => s + r.deltaPct, 0) / fallers.length
    : 0;

  const topGainer = risers[0] ?? null;
  const topLoser = fallers[0] ?? null;

  const factor = unit === "kg" ? 1 / 100 : 1;
  const unitLabel = unit === "kg" ? "₹/kg" : "₹/qtl";

  const divergingData = useMemo(() => {
    const sorted = [...rows].sort((a, b) => b.deltaPct - a.deltaPct);
    const maxTotal = compact ? 8 : 14;
    const sampled =
      sorted.length > maxTotal
        ? [
            ...sorted.slice(0, Math.ceil(maxTotal / 2)),
            ...sorted.slice(-Math.floor(maxTotal / 2)),
          ]
        : sorted;
    return sampled.map((r) => ({
      name: `${r.variety} (${r.market.split(" ")[0]})`,
      fullMarket: r.market,
      variety: r.variety,
      value:
        chartMode === "pct"
          ? Number(r.deltaPct.toFixed(1))
          : Number((r.deltaQuintal * factor).toFixed(1)),
      deltaPct: Number(r.deltaPct.toFixed(1)),
      deltaAmount: Number((r.deltaQuintal * factor).toFixed(1)),
      modal: Math.round(r.modalPricePerQuintal * factor),
      isUp: r.deltaQuintal >= 0,
    }));
  }, [rows, chartMode, factor, compact]);

  // Farmer listing ask vs mandi modal benchmark (strictly labelled separate)
  const askVsMandi = useMemo(() => {
    if (!farmerListings || farmerListings.length === 0) return [];
    return farmerListings
      .map((l) => {
        const ref = rows.find((r) => r.variety === l.variety);
        if (!ref) return null;
        const diff = l.pricePerKg - ref.modalKg;
        return {
          listingId: l.id,
          title: l.title,
          variety: l.variety,
          askKg: l.pricePerKg,
          mandiKg: ref.modalKg,
          mandiMarket: ref.market,
          mandiDeltaPct: ref.deltaPct,
          diff,
        };
      })
      .filter(Boolean) as {
      listingId: string;
      title: string;
      variety: string;
      askKg: number;
      mandiKg: number;
      mandiMarket: string;
      mandiDeltaPct: number;
      diff: number;
    }[];
  }, [farmerListings, rows]);

  if (compact) {
    return (
      <div className="space-y-4">
        {/* Compact Rising / Falling Summary */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
            <p className="flex items-center gap-1 text-[11px] font-bold text-emerald-800">
              <TrendingUp className="h-3.5 w-3.5" />
              Prices Rising
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-emerald-900 tabular-nums">
              {risers.length}
            </p>
            <p className="text-[11px] text-emerald-800/80 tabular-nums">
              Avg +{avgRisePct.toFixed(1)}% vs prior
            </p>
          </div>
          <div className="rounded-xl border border-red-200 bg-red-50/70 p-3">
            <p className="flex items-center gap-1 text-[11px] font-bold text-red-800">
              <TrendingDown className="h-3.5 w-3.5" />
              Prices Falling
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-red-900 tabular-nums">
              {fallers.length}
            </p>
            <p className="text-[11px] text-red-800/80 tabular-nums">
              Avg {avgFallPct.toFixed(1)}% vs prior
            </p>
          </div>
        </div>

        {/* Compact Top Risers & Drops Lists */}
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-orchard-900/55">
            Top Rises
          </p>
          {risers.slice(0, 2).map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-emerald-100 bg-white px-3 py-2 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-bold text-orchard-900">{r.variety}</p>
                <p className="truncate text-[11px] text-orchard-900/55">{r.market}</p>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <p className="font-extrabold text-orchard-900">
                  {formatINR(r.modalKg)}/kg
                </p>
                <p className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-700">
                  <ArrowUpRight className="h-3 w-3" />+{r.deltaPct.toFixed(1)}%
                </p>
              </div>
            </div>
          ))}

          <p className="pt-1 text-[11px] font-bold uppercase tracking-wider text-orchard-900/55">
            Top Drops
          </p>
          {fallers.slice(0, 2).map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-red-100 bg-white px-3 py-2 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-bold text-orchard-900">{r.variety}</p>
                <p className="truncate text-[11px] text-orchard-900/55">{r.market}</p>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <p className="font-extrabold text-orchard-900">
                  {formatINR(r.modalKg)}/kg
                </p>
                <p className="inline-flex items-center gap-0.5 text-[11px] font-bold text-red-600">
                  <ArrowDownRight className="h-3 w-3" />
                  {r.deltaPct.toFixed(1)}%
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Mini Diverging Bar Chart */}
        <div className="h-44 w-full rounded-xl border border-orchard-100 bg-white p-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={divergingData}
              margin={{ top: 8, right: 6, left: -24, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe7" vertical={false} />
              <XAxis
                dataKey="variety"
                tick={{ fontSize: 10, fill: "#143527" }}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={38}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#143527" }}
                tickFormatter={(v) => `${v}%`}
              />
              <ReferenceLine y={0} stroke="#64748b" strokeWidth={1} />
              <Tooltip
                formatter={(val) => [`${Number(val) > 0 ? "+" : ""}${val}%`, "Change"]}
                contentStyle={{
                  borderRadius: 10,
                  border: "1px solid #d1fae5",
                  fontSize: 11,
                }}
              />
              <Bar dataKey="deltaPct" radius={[4, 4, 4, 4]}>
                {divergingData.map((entry, idx) => (
                  <Cell
                    key={`cell-${idx}`}
                    fill={entry.isUp ? "#15803d" : "#dc2626"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200 bg-white p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
            <TrendingUp className="h-4 w-4" />
            Mandis Rising
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-orchard-900 tabular-nums">
            {risers.length}
          </p>
          <p className="mt-1 text-xs text-emerald-700 tabular-nums">
            Avg gain: +{avgRisePct.toFixed(1)}%
          </p>
        </div>

        <div className="rounded-2xl border border-red-200 bg-white p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-red-700">
            <TrendingDown className="h-4 w-4" />
            Mandis Falling
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold text-orchard-900 tabular-nums">
            {fallers.length}
          </p>
          <p className="mt-1 text-xs text-red-600 tabular-nums">
            Avg drop: {avgFallPct.toFixed(1)}%
          </p>
        </div>

        <div className="rounded-2xl border border-orchard-100 bg-white p-4">
          <p className="text-xs font-semibold text-orchard-900/60">
            Strongest Rise
          </p>
          {topGainer ? (
            <>
              <p className="mt-2 truncate font-display text-xl font-extrabold text-emerald-700 tabular-nums">
                +{topGainer.deltaPct.toFixed(1)}%
              </p>
              <p className="mt-1 truncate text-xs text-orchard-900/70">
                {topGainer.variety} · {topGainer.market.split(" ")[0]} (+
                {formatINR(Number((topGainer.deltaQuintal * factor).toFixed(0)))}{" "}
                {unitLabel})
              </p>
            </>
          ) : (
            <p className="mt-2 text-xs text-orchard-900/50">No rises in filter</p>
          )}
        </div>

        <div className="rounded-2xl border border-orchard-100 bg-white p-4">
          <p className="text-xs font-semibold text-orchard-900/60">
            Sharpest Drop
          </p>
          {topLoser ? (
            <>
              <p className="mt-2 truncate font-display text-xl font-extrabold text-red-600 tabular-nums">
                {topLoser.deltaPct.toFixed(1)}%
              </p>
              <p className="mt-1 truncate text-xs text-orchard-900/70">
                {topLoser.variety} · {topLoser.market.split(" ")[0]} (
                {formatINR(Number((topLoser.deltaQuintal * factor).toFixed(0)))}{" "}
                {unitLabel})
              </p>
            </>
          ) : (
            <p className="mt-2 text-xs text-orchard-900/50">No drops in filter</p>
          )}
        </div>
      </div>

      {/* Diverging Rises & Drops Chart */}
      <div className="rounded-2xl border border-orchard-100 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold text-orchard-900">
              Price Movement: Rises vs Drops
            </h2>
            <p className="text-xs text-orchard-900/55">
              Green bars above zero indicate rising modal prices; red bars below
              zero indicate drops vs previous observation.
            </p>
          </div>
          <div className="flex rounded-lg border border-orchard-200 bg-orchard-50/50 p-0.5">
            <button
              type="button"
              onClick={() => setChartMode("pct")}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-bold transition",
                chartMode === "pct"
                  ? "bg-white text-orchard-900 shadow-sm"
                  : "text-orchard-800/70 hover:text-orchard-900"
              )}
            >
              % Change
            </button>
            <button
              type="button"
              onClick={() => setChartMode("amount")}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-bold transition",
                chartMode === "amount"
                  ? "bg-white text-orchard-900 shadow-sm"
                  : "text-orchard-800/70 hover:text-orchard-900"
              )}
            >
              {unitLabel} Change
            </button>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={divergingData}
              margin={{ top: 12, right: 12, left: 0, bottom: 26 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2ece6" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#143527" }}
                angle={-15}
                textAnchor="end"
                height={52}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#143527" }}
                tickFormatter={(v) =>
                  chartMode === "pct" ? `${v}%` : `₹${v}`
                }
              />
              <ReferenceLine y={0} stroke="#475569" strokeWidth={1.5} />
              <Tooltip
                formatter={(val) => {
                  const n = Number(val);
                  return [
                    chartMode === "pct"
                      ? `${n > 0 ? "+" : ""}${n}%`
                      : `${n > 0 ? "+" : ""}${formatINR(n)} (${unitLabel})`,
                    n >= 0 ? "Rising" : "Falling",
                  ];
                }}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #d1fae5",
                  fontSize: 12,
                }}
              />
              <Bar dataKey="value" radius={[5, 5, 5, 5]}>
                {divergingData.map((entry, idx) => (
                  <Cell
                    key={`dcell-${idx}`}
                    fill={entry.isUp ? "#15803d" : "#dc2626"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Side-by-Side Top Risers & Top Drops */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Risers */}
        <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white">
          <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50/70 px-5 py-3.5">
            <h3 className="flex items-center gap-2 font-display text-sm font-extrabold text-emerald-900">
              <TrendingUp className="h-4 w-4 text-emerald-700" />
              Markets Rising ({risers.length})
            </h3>
            <span className="text-[11px] font-semibold text-emerald-800">
              Favorable to sell
            </span>
          </div>
          {risers.length === 0 ? (
            <p className="p-5 text-xs text-orchard-900/55">
              No rising mandis match the current filter.
            </p>
          ) : (
            <div className="divide-y divide-orchard-50">
              {risers.map((r) => {
                const changeAmt = Math.round(r.deltaQuintal * factor);
                const prevAmt = Math.round(r.previousModalPerQuintal * factor);
                const currAmt = Math.round(r.modalPricePerQuintal * factor);
                return (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-orchard-900">
                        {r.variety} · {r.market}
                      </p>
                      <p className="text-xs text-orchard-900/55 tabular-nums">
                        {r.state} · Prior {formatINR(prevAmt)} → Now{" "}
                        <strong className="text-orchard-900">
                          {formatINR(currAmt)}
                        </strong>{" "}
                        {unitLabel}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <div className="text-right tabular-nums">
                        <p className="inline-flex items-center gap-0.5 text-sm font-extrabold text-emerald-700">
                          <ArrowUpRight className="h-4 w-4" />+
                          {r.deltaPct.toFixed(1)}%
                        </p>
                        <p className="text-[11px] font-semibold text-emerald-800/80">
                          +{formatINR(changeAmt)} {unitLabel}
                        </p>
                      </div>
                      {onQuickAlert && (
                        <button
                          type="button"
                          onClick={() => onQuickAlert(r)}
                          title="Set alert for this mandi"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-orchard-100 text-orchard-700 transition hover:bg-orchard-50"
                        >
                          <BellPlus className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Fallers */}
        <div className="overflow-hidden rounded-2xl border border-red-200 bg-white">
          <div className="flex items-center justify-between border-b border-red-100 bg-red-50/70 px-5 py-3.5">
            <h3 className="flex items-center gap-2 font-display text-sm font-extrabold text-red-900">
              <TrendingDown className="h-4 w-4 text-red-600" />
              Markets Falling ({fallers.length})
            </h3>
            <span className="text-[11px] font-semibold text-red-800">
              Monitor / hold stock
            </span>
          </div>
          {fallers.length === 0 ? (
            <p className="p-5 text-xs text-orchard-900/55">
              No falling mandis match the current filter.
            </p>
          ) : (
            <div className="divide-y divide-orchard-50">
              {fallers.map((r) => {
                const changeAmt = Math.round(r.deltaQuintal * factor);
                const prevAmt = Math.round(r.previousModalPerQuintal * factor);
                const currAmt = Math.round(r.modalPricePerQuintal * factor);
                return (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-orchard-900">
                        {r.variety} · {r.market}
                      </p>
                      <p className="text-xs text-orchard-900/55 tabular-nums">
                        {r.state} · Prior {formatINR(prevAmt)} → Now{" "}
                        <strong className="text-orchard-900">
                          {formatINR(currAmt)}
                        </strong>{" "}
                        {unitLabel}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <div className="text-right tabular-nums">
                        <p className="inline-flex items-center gap-0.5 text-sm font-extrabold text-red-600">
                          <ArrowDownRight className="h-4 w-4" />
                          {r.deltaPct.toFixed(1)}%
                        </p>
                        <p className="text-[11px] font-semibold text-red-700/80">
                          {formatINR(changeAmt)} {unitLabel}
                        </p>
                      </div>
                      {onQuickAlert && (
                        <button
                          type="button"
                          onClick={() => onQuickAlert(r)}
                          title="Set alert for this mandi"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-orchard-100 text-orchard-700 transition hover:bg-orchard-50"
                        >
                          <BellPlus className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Optional Farmer Listing Ask vs Mandi Benchmark */}
      {askVsMandi.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-orchard-100 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-orchard-100 px-5 py-3.5">
            <div>
              <h3 className="font-display text-sm font-extrabold text-orchard-900">
                Your Asking Price vs Sample Mandi Modal
              </h3>
              <p className="text-xs text-orchard-900/55">
                Kept strictly separate — compares your active listings against
                nearby demo mandi observations.
              </p>
            </div>
            <Link
              href="/dashboard/farmer"
              className="text-xs font-bold text-orchard-700 hover:underline"
            >
              Adjust listings →
            </Link>
          </div>
          <div className="divide-y divide-orchard-50">
            {askVsMandi.map((row) => (
              <div
                key={row.listingId}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-xs"
              >
                <div className="min-w-0">
                  <Link
                    href={`/listings/${row.listingId}`}
                    className="font-bold text-orchard-900 hover:underline"
                  >
                    {row.title}
                  </Link>
                  <p className="text-orchard-900/55">
                    {row.variety} · Ref: {row.mandiMarket} (
                    {row.mandiDeltaPct >= 0 ? "rising" : "falling"}{" "}
                    {row.mandiDeltaPct >= 0 ? "+" : ""}
                    {row.mandiDeltaPct.toFixed(1)}%)
                  </p>
                </div>
                <div className="flex items-center gap-5 tabular-nums">
                  <div className="text-right">
                    <p className="text-[10px] text-orchard-900/50">Your Ask</p>
                    <p className="font-extrabold text-orchard-900">
                      {formatINR(row.askKg)}/kg
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-orchard-900/50">
                      Sample Mandi
                    </p>
                    <p className="font-bold text-orchard-800">
                      {formatINR(row.mandiKg)}/kg
                    </p>
                  </div>
                  <span
                    className={cn(
                      "min-w-[82px] rounded-lg px-2.5 py-1 text-center text-[11px] font-bold",
                      row.diff >= 0
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-amber-50 text-amber-800"
                    )}
                  >
                    {row.diff >= 0
                      ? `+₹${row.diff} above`
                      : `₹${Math.abs(row.diff)} below`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
