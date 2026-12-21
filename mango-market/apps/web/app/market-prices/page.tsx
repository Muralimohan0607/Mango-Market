"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Bell,
  BellOff,
  Clock,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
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
import { useStore } from "@/lib/store";
import { INDIAN_STATES, MANGO_VARIETIES } from "@/lib/demo-data";
import { Badge } from "@/components/ui/Badge";
import { cn, formatDateTime, formatINR } from "@/lib/utils";

export default function MarketPricesPage() {
  const {
    marketPrices,
    priceAlerts,
    addPriceAlert,
    togglePriceAlert,
    deletePriceAlert,
  } = useStore();

  const [variety, setVariety] = useState("all");
  const [state, setState] = useState("all");
  const [unit, setUnit] = useState<"quintal" | "kg">("kg");

  // Alert form state
  const [alertVariety, setAlertVariety] = useState<string>(MANGO_VARIETIES[0]);
  const [alertState, setAlertState] = useState<string>(INDIAN_STATES[0]);
  const [alertDirection, setAlertDirection] = useState<"below" | "above">("below");
  const [alertTarget, setAlertTarget] = useState(250);

  const filtered = useMemo(
    () =>
      marketPrices.filter((mp) => {
        if (variety !== "all" && mp.variety !== variety) return false;
        if (state !== "all" && mp.state !== state) return false;
        return true;
      }),
    [marketPrices, variety, state]
  );

  const factor = unit === "kg" ? 1 / 100 : 1;
  const chartData = filtered.map((mp) => ({
    name: `${mp.variety} (${mp.market.split(" ")[0]})`,
    Min: Math.round(mp.minPricePerQuintal * factor),
    Modal: Math.round(mp.modalPricePerQuintal * factor),
    Max: Math.round(mp.maxPricePerQuintal * factor),
  }));

  function handleCreateAlert(e: React.FormEvent) {
    e.preventDefault();
    if (alertTarget <= 0) return;
    addPriceAlert({
      variety: alertVariety,
      state: alertState,
      targetPricePerKg: alertTarget,
      direction: alertDirection,
    });
  }

  return (
    <div className="container-app py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-orchard-200/70 pb-6 md:flex-row md:items-end">
        <div>
          <Badge tone="yellow" className="mb-2">
            DEMO SAMPLE DATA · Not Live Government Feeds
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-orchard-900 sm:text-4xl">
            Mandi Price Intelligence Board
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-orchard-900/65">
            Sample mandi observations retain source, market, unit, and observed timestamp. Kept
            strictly separate from farmer marketplace asking prices.
          </p>
        </div>

        <div className="flex overflow-hidden rounded-xl border border-orchard-200 bg-white">
          <button
            type="button"
            onClick={() => setUnit("kg")}
            className={cn(
              "px-4 py-2 text-xs font-bold transition",
              unit === "kg" ? "bg-orchard-700 text-white" : "text-orchard-800 hover:bg-orchard-50"
            )}
          >
            ₹ / kg
          </button>
          <button
            type="button"
            onClick={() => setUnit("quintal")}
            className={cn(
              "px-4 py-2 text-xs font-bold transition",
              unit === "quintal"
                ? "bg-orchard-700 text-white"
                : "text-orchard-800 hover:bg-orchard-50"
            )}
          >
            ₹ / quintal (100 kg)
          </button>
        </div>
      </div>

      {/* Warning Notice */}
      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-mango-300 bg-mango-50 p-4 text-xs text-mango-900">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-mango-700" />
        <p>
          <strong>Data provenance notice:</strong> All figures below are illustrative demo records
          formatted after AGMARKNET / e-NAM / OGD schemas. Connect approved government API keys in
          the backend before displaying live mandi rates.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap gap-3">
        <select
          value={variety}
          onChange={(e) => setVariety(e.target.value)}
          className="input w-auto min-w-[180px]"
        >
          <option value="all">All varieties</option>
          {MANGO_VARIETIES.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
        <select
          value={state}
          onChange={(e) => setState(e.target.value)}
          className="input w-auto min-w-[180px]"
        >
          <option value="all">All states</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Chart */}
      <div className="card mt-6 p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-orchard-900">
            Min / Modal / Max Comparison ({unit === "kg" ? "₹/kg" : "₹/quintal"})
          </h2>
          <Badge tone="slate">Demo Snapshot</Badge>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2ece6" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#165034" }}
                angle={-15}
                textAnchor="end"
                height={50}
              />
              <YAxis tick={{ fontSize: 11, fill: "#165034" }} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #d1fae5",
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Min" fill="#86efac" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Modal" fill="#176b43" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Max" fill="#eab308" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table + Price Alerts */}
      <div className="mt-8 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Table */}
        <div className="card overflow-hidden lg:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-orchard-100 bg-orchard-50/70 text-[11px] font-bold uppercase tracking-wider text-orchard-800">
                <tr>
                  <th className="px-4 py-3">Market / State</th>
                  <th className="px-4 py-3">Variety</th>
                  <th className="px-4 py-3 text-right">Min</th>
                  <th className="px-4 py-3 text-right">Modal</th>
                  <th className="px-4 py-3 text-right">Max</th>
                  <th className="px-4 py-3">Freshness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orchard-100">
                {filtered.map((mp) => {
                  const delta = Math.round((mp.modalPricePerQuintal - mp.previousModalPerQuintal) * factor);
                  const up = delta >= 0;
                  return (
                    <tr key={mp.id} className="hover:bg-orchard-50/40">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-orchard-900">{mp.market}</p>
                        <p className="text-xs text-orchard-900/55">
                          {mp.district}, {mp.state}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge tone="yellow">{mp.variety}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right text-orchard-900/75">
                        {formatINR(Math.round(mp.minPricePerQuintal * factor))}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <p className="font-extrabold text-orchard-900">
                          {formatINR(Math.round(mp.modalPricePerQuintal * factor))}
                        </p>
                        <p
                          className={cn(
                            "inline-flex items-center gap-0.5 text-[11px] font-semibold",
                            up ? "text-orchard-600" : "text-red-600"
                          )}
                        >
                          {up ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                          {up ? `+${delta}` : delta}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-right text-orchard-900/75">
                        {formatINR(Math.round(mp.maxPricePerQuintal * factor))}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge tone={mp.freshness === "demo_recent" ? "green" : "yellow"}>
                          <Clock className="h-3 w-3" />
                          {mp.freshness === "demo_recent" ? "Sample · Recent" : "Sample · Stale"}
                        </Badge>
                        <p className="mt-1 text-[10px] text-orchard-900/45">
                          {formatDateTime(mp.observedAt)}
                        </p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Price Alerts Panel */}
        <div className="space-y-5 lg:col-span-4">
          <form onSubmit={handleCreateAlert} className="card p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-orchard-900">
              <Bell className="h-4 w-4 text-mango-600" />
              Create Price Alert
            </h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="label">Variety</label>
                <select
                  value={alertVariety}
                  onChange={(e) => setAlertVariety(e.target.value)}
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
                <label className="label">State</label>
                <select
                  value={alertState}
                  onChange={(e) => setAlertState(e.target.value)}
                  className="input"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="label">Trigger</label>
                  <select
                    value={alertDirection}
                    onChange={(e) => setAlertDirection(e.target.value as "below" | "above")}
                    className="input"
                  >
                    <option value="below">Drops below</option>
                    <option value="above">Rises above</option>
                  </select>
                </div>
                <div>
                  <label className="label">Target (₹/kg)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={alertTarget}
                    onChange={(e) => setAlertTarget(Number(e.target.value))}
                    className="input"
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary w-full">
                <Plus className="h-4 w-4" />
                Save Alert
              </button>
            </div>
          </form>

          <div className="card p-5">
            <h3 className="text-sm font-bold text-orchard-900">
              Active Watchlist ({priceAlerts.length})
            </h3>
            <div className="mt-3 space-y-2.5">
              {priceAlerts.length === 0 ? (
                <p className="text-xs text-orchard-900/55">No price alerts configured yet.</p>
              ) : (
                priceAlerts.map((a) => (
                  <div
                    key={a.id}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-xl border p-3 text-xs transition",
                      a.active
                        ? "border-orchard-200 bg-orchard-50/50"
                        : "border-slate-200 bg-slate-50 opacity-60"
                    )}
                  >
                    <div>
                      <p className="font-bold text-orchard-900">
                        {a.variety} · {a.state}
                      </p>
                      <p className="text-orchard-900/60">
                        Alert when {a.direction} {formatINR(a.targetPricePerKg)}/kg
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => togglePriceAlert(a.id)}
                        className="rounded-lg p-1.5 text-orchard-700 hover:bg-white"
                        aria-label="Toggle alert"
                      >
                        {a.active ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePriceAlert(a.id)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-white"
                        aria-label="Delete alert"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
