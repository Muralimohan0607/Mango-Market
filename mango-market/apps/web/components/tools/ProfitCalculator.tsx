"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Calculator, IndianRupee, TrendingUp } from "lucide-react";
import { MANGO_VARIETIES } from "@/lib/demo-data";
import { useStore } from "@/lib/store";
import { formatINR } from "@/lib/utils";

export function ProfitCalculator() {
  const { marketPrices } = useStore();

  const [variety, setVariety] = useState<string>(MANGO_VARIETIES[0]);
  const [acres, setAcres] = useState(3);
  const [treesPerAcre, setTreesPerAcre] = useState(40);
  const [yieldPerTreeKg, setYieldPerTreeKg] = useState(45);

  const [exportPct, setExportPct] = useState(35);
  const [gradeAPct, setGradeAPct] = useState(45);
  const [directMarkupPct, setDirectMarkupPct] = useState(14);

  const [inputCostPerAcre, setInputCostPerAcre] = useState(18000);
  const [laborPackingPerKg, setLaborPackingPerKg] = useState(14);
  const [transportPerKg, setTransportPerKg] = useState(8);

  const mandiRatePerKg = useMemo(() => {
    const matches = marketPrices.filter(
      (mp) => mp.variety.toLowerCase() === variety.toLowerCase()
    );
    if (matches.length === 0) return 180;
    const avgQuintal =
      matches.reduce((s, m) => s + m.modalPricePerQuintal, 0) / matches.length;
    return Math.round(avgQuintal / 100);
  }, [marketPrices, variety]);

  const metrics = useMemo(() => {
    const clampedExport = Math.max(0, Math.min(100, exportPct));
    const clampedGradeA = Math.max(0, Math.min(100 - clampedExport, gradeAPct));
    const procPct = Math.max(0, 100 - clampedExport - clampedGradeA);

    const totalTrees = Math.max(1, acres * treesPerAcre);
    const totalKg = Math.round(totalTrees * yieldPerTreeKg);

    const exportKg = Math.round((totalKg * clampedExport) / 100);
    const gradeAKg = Math.round((totalKg * clampedGradeA) / 100);
    const procKg = Math.max(0, totalKg - exportKg - gradeAKg);

    const mandiRevenue =
      exportKg * Math.round(mandiRatePerKg * 1.2) +
      gradeAKg * mandiRatePerKg +
      procKg * Math.round(mandiRatePerKg * 0.52);

    const directMultiplier = 1 + directMarkupPct / 100;
    const directRevenue = Math.round(mandiRevenue * directMultiplier);

    const inputTotal = Math.round(acres * inputCostPerAcre);
    const laborTotal = Math.round(totalKg * laborPackingPerKg);
    const transportTotal = Math.round(totalKg * transportPerKg);
    const totalCost = inputTotal + laborTotal + transportTotal;

    const mandiNetProfit = mandiRevenue - totalCost;
    const directNetProfit = directRevenue - totalCost;
    const profitPerAcre = Math.round(directNetProfit / Math.max(1, acres));
    const marginPct =
      directRevenue > 0 ? Math.round((directNetProfit / directRevenue) * 1000) / 10 : 0;
    const breakEvenPerKg = totalKg > 0 ? Math.round((totalCost / totalKg) * 10) / 10 : 0;

    return {
      totalTrees,
      totalKg,
      procPct,
      clampedGradeA,
      mandiRevenue,
      directRevenue,
      inputTotal,
      laborTotal,
      transportTotal,
      totalCost,
      mandiNetProfit,
      directNetProfit,
      profitPerAcre,
      marginPct,
      breakEvenPerKg,
    };
  }, [
    acres,
    directMarkupPct,
    exportPct,
    gradeAPct,
    inputCostPerAcre,
    laborPackingPerKg,
    mandiRatePerKg,
    transportPerKg,
    treesPerAcre,
    yieldPerTreeKg,
  ]);

  const chartData = [
    {
      channel: "APMC Mandi Sale",
      Revenue: Math.round(metrics.mandiRevenue / 1000),
      Cost: Math.round(metrics.totalCost / 1000),
      "Net Profit": Math.round(Math.max(0, metrics.mandiNetProfit) / 1000),
    },
    {
      channel: "Direct Mango Market",
      Revenue: Math.round(metrics.directRevenue / 1000),
      Cost: Math.round(metrics.totalCost / 1000),
      "Net Profit": Math.round(Math.max(0, metrics.directNetProfit) / 1000),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="card space-y-5 p-6 lg:col-span-5">
          <div>
            <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold text-orchard-950">
              <Calculator className="h-5 w-5 text-orchard-700" />
              Harvest &amp; Profit Inputs
            </h2>
            <p className="mt-1 text-xs text-orchard-900/65">
              Benchmarked against sample {variety} mandi rate:{" "}
              <strong className="text-orchard-950 tabular-nums">₹{mandiRatePerKg}/kg</strong>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="prof-variety" className="label">
                Mango Variety
              </label>
              <select
                id="prof-variety"
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                className="input"
              >
                {MANGO_VARIETIES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-acres" className="label">
                Orchard Area (Acres)
              </label>
              <input
                id="prof-acres"
                type="number"
                min={0.5}
                max={200}
                step={0.5}
                value={acres}
                onChange={(e) => setAcres(Math.max(0.5, Number(e.target.value) || 0.5))}
                className="input tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="prof-trees" className="label">
                Trees per Acre
              </label>
              <input
                id="prof-trees"
                type="number"
                min={10}
                max={250}
                value={treesPerAcre}
                onChange={(e) => setTreesPerAcre(Math.max(1, Number(e.target.value) || 1))}
                className="input tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="prof-yield" className="label">
                Avg Yield / Tree (kg)
              </label>
              <input
                id="prof-yield"
                type="number"
                min={5}
                max={300}
                value={yieldPerTreeKg}
                onChange={(e) => setYieldPerTreeKg(Math.max(1, Number(e.target.value) || 1))}
                className="input tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="prof-markup" className="label">
                Direct Sale Gain (%)
              </label>
              <input
                id="prof-markup"
                type="number"
                min={0}
                max={60}
                value={directMarkupPct}
                onChange={(e) =>
                  setDirectMarkupPct(Math.max(0, Math.min(60, Number(e.target.value) || 0)))
                }
                className="input tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-orchard-100 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-orchard-900/55">
              Grading Split (Processing auto-fills: {metrics.procPct}%)
            </p>
            <div>
              <div className="flex justify-between text-xs font-semibold text-orchard-900">
                <span>Export A+</span>
                <span className="tabular-nums">{exportPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={90}
                value={exportPct}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setExportPct(next);
                  if (next + gradeAPct > 100) setGradeAPct(100 - next);
                }}
                className="mt-1 w-full accent-orchard-700"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-orchard-900">
                <span>Grade A</span>
                <span className="tabular-nums">{metrics.clampedGradeA}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100 - exportPct}
                value={metrics.clampedGradeA}
                onChange={(e) => setGradeAPct(Number(e.target.value))}
                className="mt-1 w-full accent-mango-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-orchard-100 pt-4 sm:grid-cols-3">
            <div>
              <label htmlFor="prof-input" className="label text-[11px]">
                Input ₹/Acre
              </label>
              <input
                id="prof-input"
                type="number"
                min={0}
                value={inputCostPerAcre}
                onChange={(e) => setInputCostPerAcre(Math.max(0, Number(e.target.value) || 0))}
                className="input text-xs tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="prof-labor" className="label text-[11px]">
                Pack/Labor ₹/kg
              </label>
              <input
                id="prof-labor"
                type="number"
                min={0}
                value={laborPackingPerKg}
                onChange={(e) => setLaborPackingPerKg(Math.max(0, Number(e.target.value) || 0))}
                className="input text-xs tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="prof-trans" className="label text-[11px]">
                Transport ₹/kg
              </label>
              <input
                id="prof-trans"
                type="number"
                min={0}
                value={transportPerKg}
                onChange={(e) => setTransportPerKg(Math.max(0, Number(e.target.value) || 0))}
                className="input text-xs tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Outputs & Chart */}
        <div className="space-y-6 lg:col-span-7">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="card p-4">
              <p className="text-[11px] font-semibold text-orchard-900/60">Total Harvest</p>
              <p className="mt-1 font-display text-xl font-extrabold text-orchard-950 tabular-nums">
                {(metrics.totalKg / 1000).toFixed(2)} t
              </p>
              <p className="text-[11px] text-orchard-900/55 tabular-nums">
                {metrics.totalKg.toLocaleString("en-IN")} kg
              </p>
            </div>
            <div className="card p-4">
              <p className="text-[11px] font-semibold text-orchard-900/60">Total Cost</p>
              <p className="mt-1 font-display text-xl font-extrabold text-orchard-950 tabular-nums">
                {formatINR(metrics.totalCost)}
              </p>
              <p className="text-[11px] text-orchard-900/55 tabular-nums">
                Break-even ₹{metrics.breakEvenPerKg}/kg
              </p>
            </div>
            <div className="card bg-orchard-950 p-4 text-white">
              <p className="text-[11px] font-semibold text-mango-300">Direct Net Profit</p>
              <p className="mt-1 font-display text-xl font-extrabold tabular-nums">
                {formatINR(metrics.directNetProfit)}
              </p>
              <p className="text-[11px] text-white/70 tabular-nums">{metrics.marginPct}% margin</p>
            </div>
            <div className="card bg-mango-50 p-4">
              <p className="text-[11px] font-semibold text-mango-900">Profit / Acre</p>
              <p className="mt-1 font-display text-xl font-extrabold text-orchard-950 tabular-nums">
                {formatINR(metrics.profitPerAcre)}
              </p>
              <p className="text-[11px] text-orchard-900/60 tabular-nums">
                {metrics.totalTrees} trees
              </p>
            </div>
          </div>

          <div className="card p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 font-display text-lg font-extrabold text-orchard-950">
                  <TrendingUp className="h-4 w-4 text-orchard-700" />
                  Mandi vs Direct Marketplace (₹ Thousands)
                </h3>
                <p className="text-xs text-orchard-900/60">
                  Sample estimate showing potential upside from selling graded lots directly
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-orchard-50 px-3 py-1.5 text-xs font-bold text-orchard-800 tabular-nums">
                <IndianRupee className="h-3.5 w-3.5" />
                +{formatINR(Math.max(0, metrics.directNetProfit - metrics.mandiNetProfit))} extra
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="channel" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${v}k`} />
                  <Tooltip formatter={(value) => `₹${Number(value)}k`} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Revenue" fill="#15803d" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Cost" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Net Profit" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <p className="text-[11px] text-orchard-900/55">
            Projections use sample mandi rates currently loaded in Mango Market and your entered
            cost assumptions. Actual orchard returns depend on weather, grading, and daily market
            demand.
          </p>
        </div>
      </div>
    </div>
  );
}
