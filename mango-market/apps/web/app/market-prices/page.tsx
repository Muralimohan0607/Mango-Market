"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  BellOff,
  BellPlus,
  Camera,
  Clock,
  Droplets,
  Leaf,
  Plus,
  Search,
  Thermometer,
  Trash2,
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
import { FarmerMandiTrends } from "@/components/market/FarmerMandiTrends";
import { Badge } from "@/components/ui/Badge";
import { ReadInLanguageBar } from "@/components/ui/ReadInLanguageBar";
import { useI18n } from "@/lib/i18n";
import { getFeaturesHubPack } from "@/lib/i18n/features-hub";
import { cn, formatDateTime, formatINR } from "@/lib/utils";

export default function MarketPricesPage() {
  const { locale, meta } = useI18n();
  const pack = getFeaturesHubPack(locale);
  const isKn = locale === "kn";
  const {
    marketPrices,
    listings,
    priceAlerts,
    addPriceAlert,
    togglePriceAlert,
    deletePriceAlert,
  } = useStore();

  const [variety, setVariety] = useState("all");
  const [state, setState] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [trendFilter, setTrendFilter] = useState<"all" | "rising" | "falling">("all");
  const [unit, setUnit] = useState<"quintal" | "kg">("kg");

  // Alert form state
  const [alertVariety, setAlertVariety] = useState<string>(MANGO_VARIETIES[0]);
  const [alertState, setAlertState] = useState<string>(INDIAN_STATES[0]);
  const [alertDirection, setAlertDirection] = useState<"below" | "above">("below");
  const [alertTarget, setAlertTarget] = useState(250);

  // Humidity & fungal outbreak risk state
  const [riskState, setRiskState] = useState<string>("Maharashtra");
  const [humidityPct, setHumidityPct] = useState<number>(78);
  const [tempC, setTempC] = useState<number>(28);

  const humidityRisks = useMemo(() => {
    const coastalBonus = ["Maharashtra", "Kerala", "Karnataka", "Tamil Nadu", "West Bengal"].includes(
      riskState
    )
      ? 6
      : 0;
    const h = humidityPct + coastalBonus;

    const anthracnoseScore =
      (h >= 80 ? 2 : h >= 68 ? 1 : 0) + (tempC >= 24 && tempC <= 32 ? 2 : tempC >= 20 && tempC <= 35 ? 1 : 0);
    const mildewScore =
      (h >= 58 && h <= 82 ? 2 : h > 82 ? 1 : 0) +
      (tempC >= 18 && tempC <= 26 ? 2 : tempC > 26 && tempC <= 30 ? 1 : 0);
    const cankerScore =
      (h >= 82 ? 2 : h >= 72 ? 1 : 0) + (tempC >= 26 && tempC <= 34 ? 1 : 0);

    const toLevel = (score: number): "High" | "Moderate" | "Low" =>
      score >= 3 ? "High" : score === 2 ? "Moderate" : "Low";

    return [
      {
        name: "Anthracnose (Black Spot)",
        level: toLevel(anthracnoseScore),
        trigger: "Warm & humid (>75% RH, 24–32°C)",
        action: "Preventive Neem oil 3 ml/L or Azoxystrobin 1 ml/L before rain.",
      },
      {
        name: "Powdery Mildew",
        level: toLevel(mildewScore),
        trigger: "Cool humid mornings (58–82% RH, 18–26°C)",
        action: "Sour buttermilk + hing spray or wettable sulphur before panicle burn.",
      },
      {
        name: "Bacterial Canker",
        level: toLevel(cankerScore),
        trigger: "High humidity (>80% RH) & wind-driven showers",
        action: "Copper oxychloride 2.5 ml/L shield spray after storm pruning.",
      },
    ];
  }, [humidityPct, riskState, tempC]);

  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return marketPrices.filter((mp) => {
      if (variety !== "all" && mp.variety !== variety) return false;
      if (state !== "all" && mp.state !== state) return false;
      if (
        q &&
        !`${mp.market} ${mp.district} ${mp.state} ${mp.variety}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [marketPrices, variety, state, searchQuery]);

  const risingCount = useMemo(
    () => baseFiltered.filter((mp) => mp.modalPricePerQuintal > mp.previousModalPerQuintal).length,
    [baseFiltered]
  );
  const fallingCount = useMemo(
    () => baseFiltered.filter((mp) => mp.modalPricePerQuintal < mp.previousModalPerQuintal).length,
    [baseFiltered]
  );

  const filtered = useMemo(() => {
    if (trendFilter === "rising") {
      return baseFiltered.filter((mp) => mp.modalPricePerQuintal > mp.previousModalPerQuintal);
    }
    if (trendFilter === "falling") {
      return baseFiltered.filter((mp) => mp.modalPricePerQuintal < mp.previousModalPerQuintal);
    }
    return baseFiltered;
  }, [baseFiltered, trendFilter]);

  const myFarmerLots = useMemo(
    () => listings.filter((l) => l.sellerId === "seller-desai"),
    [listings]
  );

  const factor = unit === "kg" ? 1 / 100 : 1;
  const chartData = filtered.map((mp) => ({
    name: `${mp.variety} (${mp.market.split(" ")[0]})`,
    Min: Math.round(mp.minPricePerQuintal * factor),
    Modal: Math.round(mp.modalPricePerQuintal * factor),
    Max: Math.round(mp.maxPricePerQuintal * factor),
  }));

  function handleQuickAlert(mp: (typeof marketPrices)[number]) {
    setAlertVariety(mp.variety);
    setAlertState(mp.state);
    setAlertDirection(mp.modalPricePerQuintal >= mp.previousModalPerQuintal ? "above" : "below");
    setAlertTarget(Math.round(mp.modalPricePerQuintal / 100));
    document.getElementById("price-alert-form")?.scrollIntoView({ behavior: "smooth" });
  }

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
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-orchard-900 sm:text-4xl">
            Farmer Mandi Price Rises &amp; Drops
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-orchard-900/65">
            Track which mandis are rising or falling compared to prior observations, and benchmark
            your asking prices separately.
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
          <strong>Data provenance notice:</strong> All figures below are illustrative demo sample
          records formatted after AGMARKNET / e-NAM / OGD schemas. Kept strictly separate from
          farmer marketplace asking prices.
        </p>
      </div>

      {/* Filters & Trend Segmented Tabs */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-[210px] flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-700/60" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mandi, district, variety..."
              className="input pl-9"
            />
          </div>
          <select
            value={variety}
            onChange={(e) => setVariety(e.target.value)}
            className="input w-auto min-w-[160px]"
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
            className="input w-auto min-w-[160px]"
          >
            <option value="all">All states</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex rounded-xl border border-orchard-200 bg-orchard-50/60 p-1">
          <button
            type="button"
            onClick={() => setTrendFilter("all")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-bold transition tabular-nums whitespace-nowrap",
              trendFilter === "all"
                ? "bg-white text-orchard-900 shadow-sm"
                : "text-orchard-800/70 hover:text-orchard-900"
            )}
          >
            All ({baseFiltered.length})
          </button>
          <button
            type="button"
            onClick={() => setTrendFilter("rising")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-bold transition tabular-nums whitespace-nowrap",
              trendFilter === "rising"
                ? "bg-emerald-700 text-white shadow-sm"
                : "text-emerald-800 hover:bg-emerald-50"
            )}
          >
            Rising Only ({risingCount})
          </button>
          <button
            type="button"
            onClick={() => setTrendFilter("falling")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-bold transition tabular-nums whitespace-nowrap",
              trendFilter === "falling"
                ? "bg-red-600 text-white shadow-sm"
                : "text-red-700 hover:bg-red-50"
            )}
          >
            Falling Only ({fallingCount})
          </button>
        </div>
      </div>

      {/* Farmer Mandi Rises & Drops Dashboard */}
      <div className="mt-6">
        <FarmerMandiTrends
          records={filtered}
          farmerListings={myFarmerLots}
          unit={unit}
          onQuickAlert={handleQuickAlert}
        />
      </div>

      {/* Min / Modal / Max Chart */}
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
                  <th className="px-4 py-3 text-right">Change</th>
                  <th className="px-4 py-3">Freshness</th>
                  <th className="px-4 py-3 text-right">Alert</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orchard-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-xs text-orchard-900/55">
                      No mandi observations match your current filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((mp) => {
                    const deltaQuintal = mp.modalPricePerQuintal - mp.previousModalPerQuintal;
                    const delta = Math.round(deltaQuintal * factor);
                    const deltaPct =
                      mp.previousModalPerQuintal > 0
                        ? (deltaQuintal / mp.previousModalPerQuintal) * 100
                        : 0;
                    const up = deltaQuintal >= 0;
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
                        <td className="px-4 py-3.5 text-right text-orchard-900/75 tabular-nums">
                          {formatINR(Math.round(mp.minPricePerQuintal * factor))}
                        </td>
                        <td className="px-4 py-3.5 text-right font-extrabold text-orchard-900 tabular-nums">
                          {formatINR(Math.round(mp.modalPricePerQuintal * factor))}
                        </td>
                        <td className="px-4 py-3.5 text-right text-orchard-900/75 tabular-nums">
                          {formatINR(Math.round(mp.maxPricePerQuintal * factor))}
                        </td>
                        <td className="px-4 py-3.5 text-right tabular-nums">
                          <span
                            className={cn(
                              "inline-flex items-center gap-0.5 rounded-md px-2 py-0.5 text-[11px] font-bold whitespace-nowrap",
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
                            {up ? "Rising" : "Falling"} {up ? "+" : ""}
                            {deltaPct.toFixed(1)}%
                          </span>
                          <p
                            className={cn(
                              "mt-0.5 text-[11px] font-semibold",
                              up ? "text-emerald-700" : "text-red-600"
                            )}
                          >
                            {up ? `+${formatINR(delta)}` : formatINR(delta)}
                          </p>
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
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleQuickAlert(mp)}
                            className="inline-flex items-center gap-1 rounded-lg border border-orchard-200 px-2.5 py-1 text-[11px] font-bold text-orchard-800 transition hover:bg-orchard-50 whitespace-nowrap"
                          >
                            <BellPlus className="h-3.5 w-3.5" />
                            Watch
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Price Alerts Panel */}
        <div className="space-y-5 lg:col-span-4">
          <form id="price-alert-form" onSubmit={handleCreateAlert} className="card p-5">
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

      {/* Humidity & Fungal Outbreak Risk Checker */}
      <section id="humidity-risk" dir={meta.dir} className="card mt-8 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-orchard-100 pb-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-orchard-700">
              {isKn
                ? "ಹವಾಮಾನ ಆಧಾರಿತ ತೋಟದ ರಕ್ಷಣೆ"
                : locale === "en"
                ? "Weather-Linked Orchard Protection"
                : pack.features.voiceHumidity.subtitle}
            </p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-orchard-950 sm:text-2xl">
              {isKn
                ? "ತೇವಾಂಶ & ಶಿಲೀಂಧ್ರ ರೋಗ ಅಪಾಯ ಪರಿಶೀಲನೆ"
                : locale === "en"
                ? "Humidity & Fungal Outbreak Risk Checker"
                : pack.features.voiceHumidity.title}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-orchard-900/65 sm:text-sm">
              {locale === "en"
                ? "Adjust your local humidity and temperature (or ask Mango Mitr by voice) to estimate immediate mango fungal and bacterial risk before spraying."
                : pack.features.voiceHumidity.description}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/crop-care#scanner" className="btn-secondary text-xs">
              <Camera className="h-3.5 w-3.5" />
              {pack.features.scanner.cta}
            </Link>
            <Link href="/crop-care#organic" className="btn-primary text-xs">
              <Leaf className="h-3.5 w-3.5" />
              {pack.features.scanner.secondary}
            </Link>
          </div>
        </div>

        <ReadInLanguageBar
          className="mt-4"
          compact
          title={pack.features.voiceHumidity.title}
          readText={`At ${humidityPct}% humidity and ${tempC} degrees Celsius in ${riskState}: ${humidityRisks
            .map((r) => `${r.name} is ${r.level} risk — ${r.action}`)
            .join(" ")}`}
        />

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div>
              <label htmlFor="risk-state" className="label">
                Orchard State
              </label>
              <select
                id="risk-state"
                value={riskState}
                onChange={(e) => setRiskState(e.target.value)}
                className="input"
              >
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-bold text-orchard-900">
                <span className="inline-flex items-center gap-1.5">
                  <Droplets className="h-3.5 w-3.5 text-orchard-700" />
                  Relative Humidity
                </span>
                <span className="tabular-nums text-orchard-800">{humidityPct}%</span>
              </div>
              <input
                type="range"
                min={30}
                max={98}
                value={humidityPct}
                onChange={(e) => setHumidityPct(Number(e.target.value))}
                className="mt-2 w-full accent-orchard-700"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-bold text-orchard-900">
                <span className="inline-flex items-center gap-1.5">
                  <Thermometer className="h-3.5 w-3.5 text-mango-700" />
                  Orchard Temperature
                </span>
                <span className="tabular-nums text-orchard-800">{tempC}°C</span>
              </div>
              <input
                type="range"
                min={14}
                max={42}
                value={tempC}
                onChange={(e) => setTempC(Number(e.target.value))}
                className="mt-2 w-full accent-mango-600"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { label: "Konkan Rainy (88% / 27°C)", state: "Maharashtra", h: 88, t: 27 },
                { label: "Cool Flowering (68% / 22°C)", state: "Uttar Pradesh", h: 68, t: 22 },
                { label: "Dry Heat (42% / 36°C)", state: "Gujarat", h: 42, t: 36 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setRiskState(preset.state);
                    setHumidityPct(preset.h);
                    setTempC(preset.t);
                  }}
                  className="rounded-lg bg-orchard-50 px-2.5 py-1.5 text-[11px] font-semibold text-orchard-900 transition hover:bg-orchard-100"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-7">
            {humidityRisks.map((risk) => (
              <div
                key={risk.name}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border p-4",
                  risk.level === "High"
                    ? "border-red-200 bg-red-50/50"
                    : risk.level === "Moderate"
                    ? "border-amber-200 bg-amber-50/50"
                    : "border-emerald-200 bg-emerald-50/40"
                )}
              >
                <div>
                  <span
                    className={cn(
                      "text-[11px] font-extrabold uppercase tracking-wider",
                      risk.level === "High"
                        ? "text-red-700"
                        : risk.level === "Moderate"
                        ? "text-amber-800"
                        : "text-emerald-800"
                    )}
                  >
                    {risk.level} Risk
                  </span>
                  <h3 className="mt-1 font-display text-sm font-extrabold text-orchard-950">
                    {risk.name}
                  </h3>
                  <p className="mt-1 text-[11px] text-orchard-900/60">{risk.trigger}</p>
                </div>
                <p className="mt-3 border-t border-black/5 pt-2.5 text-xs leading-relaxed text-orchard-900/80">
                  {risk.action}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
