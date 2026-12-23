"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  BellOff,
  BellPlus,
  Camera,
  CheckCircle2,
  Clock,
  Download,
  Droplets,
  Globe2,
  Leaf,
  MapPin,
  Plus,
  Search,
  Thermometer,
  Trash2,
  Upload,
  X,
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
import {
  getKolarMandis,
  getStateMandiSummaries,
  INDIAN_REGIONS,
  MANDI_STATUS_OPTIONS,
  MANDI_STATUS_STYLE,
  TRADE_TYPE_OPTIONS,
  TRADE_TYPE_STYLE,
  type IndianRegion,
  type MandiStatus,
  type TradeType,
} from "@/lib/mandi-data";
import type { MarketPriceRecord } from "@/lib/types";
import { FarmerMandiTrends } from "@/components/market/FarmerMandiTrends";
import { Badge } from "@/components/ui/Badge";
import { ReadInLanguageBar } from "@/components/ui/ReadInLanguageBar";
import { useI18n } from "@/lib/i18n";
import { getFeaturesHubPack } from "@/lib/i18n/features-hub";
import { cn, formatDateTime, formatINR } from "@/lib/utils";

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function clampPrice(n: number): number | null {
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(Math.min(200000, Math.max(1, n)));
}

function sanitizeText(v: string | undefined, maxLen = 80): string {
  return (v ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, maxLen);
}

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

  const [regionFilter, setRegionFilter] = useState<"all" | IndianRegion>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | MandiStatus>("all");
  const [tradeFilter, setTradeFilter] = useState<"all" | TradeType>("all");
  const [variety, setVariety] = useState("all");
  const [state, setState] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [trendFilter, setTrendFilter] = useState<"all" | "rising" | "falling">("all");
  const [unit, setUnit] = useState<"quintal" | "kg">("kg");
  const [importedRecords, setImportedRecords] = useState<MarketPriceRecord[]>([]);
  const [importNotice, setImportNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const allRecords = useMemo(
    () => [...importedRecords, ...marketPrices],
    [importedRecords, marketPrices]
  );

  const kolarMandis = useMemo(() => getKolarMandis(allRecords), [allRecords]);
  const kolarNamedYardCount = useMemo(
    () => new Set(kolarMandis.map((m) => m.market)).size,
    [kolarMandis]
  );

  const allStateSummaries = useMemo(
    () => getStateMandiSummaries(allRecords),
    [allRecords]
  );

  const regionStateSummaries = useMemo(() => {
    if (regionFilter === "all") return allStateSummaries;
    return allStateSummaries.filter((s) => s.region === regionFilter);
  }, [allStateSummaries, regionFilter]);

  const activePeakCount = useMemo(
    () => allRecords.filter((mp) => mp.mandiStatus === "Peak Season").length,
    [allRecords]
  );
  const activeOpenCount = useMemo(
    () => allRecords.filter((mp) => mp.mandiStatus === "Open").length,
    [allRecords]
  );
  const exportHubCount = useMemo(
    () =>
      allRecords.filter(
        (mp) => mp.tradeType === "Export Hub" || mp.tradeType === "Export & Import"
      ).length,
    [allRecords]
  );
  const importHubCount = useMemo(
    () =>
      allRecords.filter(
        (mp) => mp.tradeType === "Import Hub" || mp.tradeType === "Export & Import"
      ).length,
    [allRecords]
  );
  const totalArrivalsAllIndia = useMemo(
    () => allRecords.reduce((sum, mp) => sum + (mp.arrivalTonnes ?? 0), 0),
    [allRecords]
  );

  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRecords.filter((mp) => {
      if (regionFilter !== "all" && mp.region !== regionFilter) return false;
      if (statusFilter !== "all" && mp.mandiStatus !== statusFilter) return false;
      if (tradeFilter !== "all" && mp.tradeType !== tradeFilter) return false;
      if (variety !== "all" && mp.variety !== variety) return false;
      if (state !== "all" && mp.state !== state) return false;
      if (
        q &&
        !`${mp.market} ${mp.taluk ?? ""} ${mp.district} ${mp.state} ${mp.variety} ${mp.apmcCode ?? ""} ${mp.mandiStatus ?? ""} ${mp.tradeType ?? ""} ${mp.exportStatus ?? ""} ${mp.exportDestinations ?? ""} ${mp.importFrom ?? ""}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allRecords, regionFilter, statusFilter, tradeFilter, variety, state, searchQuery]);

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
  const chartSource = useMemo(() => {
    if (filtered.length <= 14) return filtered;
    return [...filtered]
      .sort((a, b) => (b.arrivalTonnes ?? 0) - (a.arrivalTonnes ?? 0))
      .slice(0, 14);
  }, [filtered]);

  const chartData = chartSource.map((mp) => ({
    name: `${mp.variety} (${mp.market.split(" ")[0]})`,
    Min: Math.round(mp.minPricePerQuintal * factor),
    Modal: Math.round(mp.modalPricePerQuintal * factor),
    Max: Math.round(mp.maxPricePerQuintal * factor),
  }));

  const voiceMandiSummary = useMemo(() => {
    const scope =
      state !== "all"
        ? state
        : regionFilter !== "all"
        ? `${regionFilter} India`
        : `all ${allStateSummaries.length} Indian states and union territories`;
    const sampleTop = [...filtered]
      .sort((a, b) => b.modalPricePerQuintal - a.modalPricePerQuintal)
      .slice(0, 3)
      .map(
        (m) =>
          `${m.market} (${m.state}) ${m.variety} at Rs ${Math.round(m.modalPricePerQuintal / 100)} per kg, status ${m.mandiStatus ?? "Open"}`
      )
      .join(". ");
    return `Sample mandi status across ${scope}: ${filtered.length} mandis tracked, ${risingCount} rising and ${fallingCount} falling. ${sampleTop ? `Top rates: ${sampleTop}.` : ""}`;
  }, [state, regionFilter, allStateSummaries.length, filtered, risingCount, fallingCount]);

  function handleExportCsv() {
    const header = [
      "APMC Code",
      "State",
      "Region",
      "District",
      "Taluk",
      "Mandi",
      "Variety",
      "Status",
      "Demand",
      "Trade Type",
      "Export Status",
      "Export Destinations",
      "Import From",
      "Arrivals (Tonnes/Day)",
      "Min (Rs/Quintal)",
      "Modal (Rs/Quintal)",
      "Max (Rs/Quintal)",
      "Previous Modal (Rs/Quintal)",
      "Min (Rs/Kg)",
      "Modal (Rs/Kg)",
      "Max (Rs/Kg)",
    ];
    const escapeCsv = (v: unknown) => {
      const s = String(v ?? "");
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = filtered.map((mp) => [
      mp.apmcCode ?? "",
      mp.state,
      mp.region ?? "",
      mp.district,
      mp.taluk ?? "",
      mp.market,
      mp.variety,
      mp.mandiStatus ?? "Open",
      mp.demandLevel ?? "Steady",
      mp.tradeType ?? "Domestic",
      mp.exportStatus ?? "Domestic Only",
      mp.exportDestinations ?? "",
      mp.importFrom ?? "",
      mp.arrivalTonnes ?? 0,
      mp.minPricePerQuintal,
      mp.modalPricePerQuintal,
      mp.maxPricePerQuintal,
      mp.previousModalPerQuintal,
      Math.round(mp.minPricePerQuintal / 100),
      Math.round(mp.modalPricePerQuintal / 100),
      Math.round(mp.maxPricePerQuintal / 100),
    ]);
    const csv = [header, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mango-mandi-prices-${state === "all" ? "all-india" : state.toLowerCase().replace(/\s+/g, "-")}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  async function handleImportCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 1_000_000) {
      setImportNotice({ type: "error", text: "CSV file is too large (max 1 MB)." });
      return;
    }

    try {
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        setImportNotice({
          type: "error",
          text: "CSV must include a header row and at least one mandi price row.",
        });
        return;
      }

      const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
      const col = (...candidates: string[]) =>
        headers.findIndex((h) => candidates.some((c) => h.includes(c)));

      const iState = col("state");
      const iMarket = col("mandi", "market");
      const iVariety = col("variety");
      const iDistrict = col("district");
      const iTaluk = col("taluk");
      const iRegion = col("region");
      const iApmc = col("apmc", "code");
      const iStatus = col("status");
      const iDemand = col("demand");
      const iTrade = col("trade type", "trade");
      const iExpStatus = col("export status");
      const iExpDest = col("export dest", "destination");
      const iImpFrom = col("import from", "import");
      const iArrivals = col("arrival", "tonnes");
      const iMinQ = headers.findIndex((h) => h.includes("min") && h.includes("quintal"));
      const iModalQ = headers.findIndex((h) => h.includes("modal") && h.includes("quintal"));
      const iMaxQ = headers.findIndex((h) => h.includes("max") && h.includes("quintal"));
      const iPrevQ = headers.findIndex((h) => h.includes("previous") && h.includes("quintal"));
      const iModalKg = headers.findIndex((h) => h.includes("modal") && h.includes("kg"));

      if (iState === -1 || iMarket === -1 || iVariety === -1) {
        setImportNotice({
          type: "error",
          text: "Missing required columns: State, Mandi, and Variety. Export a CSV template first for exact headers.",
        });
        return;
      }

      const parsed: MarketPriceRecord[] = [];
      const rowLimit = Math.min(lines.length, 201);
      for (let idx = 1; idx < rowLimit; idx++) {
        const vals = parseCsvLine(lines[idx]);
        const rowState = sanitizeText(vals[iState], 60);
        const rowMarket = sanitizeText(vals[iMarket], 100);
        const rowVariety = sanitizeText(vals[iVariety], 50);
        if (!rowState || !rowMarket || !rowVariety) continue;

        let modalQ =
          iModalQ >= 0 ? clampPrice(Number(vals[iModalQ])) : null;
        if (modalQ === null && iModalKg >= 0) {
          const kg = clampPrice(Number(vals[iModalKg]));
          if (kg !== null) modalQ = Math.min(200000, kg * 100);
        }
        if (modalQ === null) continue;

        const rawMin = iMinQ >= 0 ? clampPrice(Number(vals[iMinQ])) : null;
        const rawMax = iMaxQ >= 0 ? clampPrice(Number(vals[iMaxQ])) : null;
        const minQ = rawMin !== null ? Math.min(rawMin, modalQ) : Math.round(modalQ * 0.85);
        const maxQ = rawMax !== null ? Math.max(rawMax, modalQ) : Math.round(modalQ * 1.15);
        const prevQ =
          (iPrevQ >= 0 ? clampPrice(Number(vals[iPrevQ])) : null) ?? modalQ;

        const rawStatus = iStatus >= 0 ? sanitizeText(vals[iStatus], 30) : "Open";
        const mandiStatus = MANDI_STATUS_OPTIONS.includes(rawStatus as MandiStatus)
          ? (rawStatus as MandiStatus)
          : "Open";

        const rawRegion = iRegion >= 0 ? sanitizeText(vals[iRegion], 20) : "South";
        const region = INDIAN_REGIONS.includes(rawRegion as IndianRegion)
          ? (rawRegion as IndianRegion)
          : "South";

        const rawTrade = iTrade >= 0 ? sanitizeText(vals[iTrade], 30) : "Domestic";
        const tradeType = TRADE_TYPE_OPTIONS.includes(rawTrade as TradeType)
          ? (rawTrade as TradeType)
          : "Domestic";

        const rawDemand = iDemand >= 0 ? sanitizeText(vals[iDemand], 20) : "Steady";
        const demandLevel: "High" | "Steady" | "Soft" =
          rawDemand === "High" || rawDemand === "Soft" ? rawDemand : "Steady";

        const rawExpStatus = iExpStatus >= 0 ? sanitizeText(vals[iExpStatus], 30) : "";
        const exportStatus: MarketPriceRecord["exportStatus"] =
          rawExpStatus === "APEDA Packhouse" ||
          rawExpStatus === "Active Export" ||
          rawExpStatus === "Import Gateway" ||
          rawExpStatus === "Domestic Only"
            ? rawExpStatus
            : tradeType === "Import Hub"
            ? "Import Gateway"
            : tradeType === "Domestic"
            ? "Domestic Only"
            : "Active Export";

        const arrivalsNum = iArrivals >= 0 ? Number(vals[iArrivals]) : 0;
        const arrivalTonnes =
          Number.isFinite(arrivalsNum) && arrivalsNum >= 0
            ? Math.min(10000, Math.round(arrivalsNum))
            : 0;

        parsed.push({
          id: `csv-${Date.now()}-${idx}`,
          market: rowMarket,
          state: rowState,
          district: sanitizeText(iDistrict >= 0 ? vals[iDistrict] : rowState, 60) || rowState,
          taluk: iTaluk >= 0 ? sanitizeText(vals[iTaluk], 60) || undefined : undefined,
          variety: rowVariety,
          region,
          minPricePerQuintal: minQ,
          maxPricePerQuintal: maxQ,
          modalPricePerQuintal: modalQ,
          previousModalPerQuintal: prevQ,
          mandiStatus,
          demandLevel,
          arrivalTonnes,
          apmcCode: iApmc >= 0 ? sanitizeText(vals[iApmc], 20) || undefined : undefined,
          tradeType,
          exportStatus,
          exportDestinations:
            iExpDest >= 0 ? sanitizeText(vals[iExpDest], 120) || undefined : undefined,
          importFrom:
            iImpFrom >= 0 ? sanitizeText(vals[iImpFrom], 120) || undefined : undefined,
          source: "USER IMPORT — CSV Upload",
          observedAt: new Date().toISOString(),
          freshness: "demo_recent",
        });
      }

      if (parsed.length === 0) {
        setImportNotice({
          type: "error",
          text: "No valid rows found. Ensure State, Mandi, Variety, and Modal (Rs/Quintal or Rs/Kg) are filled.",
        });
        return;
      }

      setImportedRecords((prev) => [...parsed, ...prev].slice(0, 200));
      setImportNotice({
        type: "success",
        text: `Imported ${parsed.length} mandi ${parsed.length === 1 ? "row" : "rows"} from ${file.name}.`,
      });
    } catch {
      setImportNotice({
        type: "error",
        text: "Could not read CSV file. Please upload a standard UTF-8 .csv file.",
      });
    }
  }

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
            ALL-INDIA DEMO SAMPLE · 31 States &amp; UTs · Not Live Government Feeds
          </Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-orchard-900 sm:text-4xl">
            {isKn
              ? "ಎಲ್ಲಾ ರಾಜ್ಯಗಳ ಮಾವು ಮಂಡಿ ಬೆಲೆ ಮತ್ತು ಸ್ಥಿತಿ"
              : "All-India Mango Mandi Prices & Status"}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-orchard-900/65">
            {isKn
              ? "ಭಾರತದ 28 ರಾಜ್ಯಗಳು ಮತ್ತು 3 ಕೇಂದ್ರಾಡಳಿತ ಪ್ರದೇಶಗಳ ಮಾವು ಮಂಡಿಗಳ ಬೆಲೆ, ಆಗಮನ ಪ್ರಮಾಣ, ಬೇಡಿಕೆ ಮತ್ತು ಋತುಮಾನದ ಸ್ಥಿತಿಯನ್ನು ನೋಡಿ."
              : "Check every major mango mandi status, daily arrivals, demand level, and price rises or drops across all 28 Indian states and 3 UTs."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleImportCsvFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary h-9 text-xs"
          >
            <Upload className="h-3.5 w-3.5" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="btn-secondary h-9 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          {importedRecords.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setImportedRecords([]);
                setImportNotice(null);
              }}
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 text-xs font-bold text-amber-900 hover:bg-amber-100"
            >
              <X className="h-3.5 w-3.5" />
              Clear Imported ({importedRecords.length})
            </button>
          )}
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

      {/* Listen / Read in Indian Language */}
      <ReadInLanguageBar
        className="mt-4"
        compact
        title={isKn ? "ಎಲ್ಲಾ ರಾಜ್ಯಗಳ ಮಾವು ಮಂಡಿ ಸ್ಥಿತಿ" : "All-India Mango Mandi Status Summary"}
        readText={voiceMandiSummary}
      />

      {/* CSV Import Feedback */}
      {importNotice && (
        <div
          className={cn(
            "mt-4 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-semibold",
            importNotice.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-900"
              : "border-red-300 bg-red-50 text-red-900"
          )}
        >
          <span className="flex items-center gap-2">
            {importNotice.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            {importNotice.text}
          </span>
          <button
            type="button"
            onClick={() => setImportNotice(null)}
            className="rounded-md p-1 hover:bg-black/5"
            aria-label="Dismiss notice"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* All-India Summary KPIs */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-orchard-200 bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-orchard-700/70">
            States &amp; UTs Covered
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-orchard-950 tabular-nums">
            {allStateSummaries.length}
          </p>
          <p className="text-xs text-orchard-900/55">Pan-India farmer directory</p>
        </div>
        <div className="rounded-2xl border border-orchard-200 bg-white p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-orchard-700/70">
            Total Mandis Tracked
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-orchard-950 tabular-nums">
            {allRecords.length}
          </p>
          <p className="text-xs text-orchard-900/55">
            {kolarNamedYardCount} Kolar yards listed first
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            Peak Season / Open
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-emerald-950 tabular-nums">
            {activePeakCount} / {activeOpenCount}
          </p>
          <p className="text-xs text-emerald-800/75">Active trading yards</p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-sky-900">
            Export / Import Hubs
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-sky-950 tabular-nums">
            {exportHubCount} / {importHubCount}
          </p>
          <p className="text-xs text-sky-900/75">APEDA &amp; trade gateways</p>
        </div>
        <div className="col-span-2 rounded-2xl border border-mango-200 bg-mango-50/60 p-4 lg:col-span-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-mango-800">
            Total Daily Arrivals
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold text-orchard-950 tabular-nums">
            {totalArrivalsAllIndia.toLocaleString("en-IN")} t
          </p>
          <p className="text-xs text-orchard-900/60">Combined sample volume/day</p>
        </div>
      </div>

      {/* Featured Kolar District Mango Mandis (Listed FIRST) */}
      <section className="card mt-6 border-2 border-orchard-300 bg-gradient-to-br from-orchard-50/70 via-white to-mango-50/50 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-orchard-200/70 pb-4 sm:flex-row sm:items-end">
          <div>
            <Badge tone="green" className="mb-2">
              {isKn
                ? "ಮೊದಲು ಕೋಲಾರ ಜಿಲ್ಲೆಯ ಎಲ್ಲಾ ಮಾವು ಮಂಡಿಗಳು"
                : `PRIORITY DISTRICT · ${kolarNamedYardCount} Named Kolar Yards · ${kolarMandis.length} Rate Entries`}
            </Badge>
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-orchard-950">
              <MapPin className="h-5 w-5 text-orchard-700" />
              {isKn
                ? "ಕೋಲಾರ ಜಿಲ್ಲೆಯ ಮಾವು ಮಂಡಿಗಳು (ಕರ್ನಾಟಕ)"
                : "Kolar District Mango Mandis (Karnataka) — Listed First"}
            </h2>
            <p className="mt-1 text-xs text-orchard-900/65">
              All major Kolar district APMC yards &amp; sub-markets — Srinivaspur, Kolar, Mulbagal,
              Malur, Bangarapet, KGF, Hogalagere, Rayalpad, Ronur, Gownipalli &amp; Vemgal — with
              prices, status, and export/import trade links.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setRegionFilter("South");
                setState("Karnataka");
                setSearchQuery("Kolar");
                document.getElementById("all-india-mandi-table")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="btn-primary h-9 text-xs"
            >
              Filter Kolar in Table
            </button>
            <button
              type="button"
              onClick={() => {
                setTradeFilter("Export Hub");
                document.getElementById("all-india-mandi-table")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="btn-secondary h-9 text-xs"
            >
              <Globe2 className="h-3.5 w-3.5" />
              All-India Export Hubs
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {kolarMandis.map((mp) => {
            const stStyle = MANDI_STATUS_STYLE[mp.mandiStatus ?? "Open"];
            const tradeType: TradeType = mp.tradeType ?? "Domestic";
            const trStyle = TRADE_TYPE_STYLE[tradeType];
            const deltaQuintal = mp.modalPricePerQuintal - mp.previousModalPerQuintal;
            const deltaPct =
              mp.previousModalPerQuintal > 0
                ? (deltaQuintal / mp.previousModalPerQuintal) * 100
                : 0;
            const up = deltaQuintal >= 0;
            return (
              <div
                key={mp.id}
                className="flex flex-col justify-between rounded-2xl border border-orchard-200/90 bg-white p-4 shadow-sm transition hover:border-orchard-400"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-extrabold leading-snug text-orchard-950">
                        {mp.market}
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold text-orchard-900/55">
                        {mp.taluk ? `${mp.taluk} Taluk` : mp.district} · {mp.apmcCode ?? "KA"}
                      </p>
                    </div>
                    <Badge tone="yellow" className="shrink-0">
                      {mp.variety}
                    </Badge>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-2 tabular-nums">
                    <div>
                      <p className="text-lg font-extrabold text-orchard-900">
                        {formatINR(Math.round(mp.modalPricePerQuintal * factor))}
                        <span className="text-[11px] font-semibold text-orchard-900/50">
                          /{unit === "kg" ? "kg" : "qtl"}
                        </span>
                      </p>
                      <p className="text-[10px] text-orchard-900/55">
                        Min {formatINR(Math.round(mp.minPricePerQuintal * factor))} · Max{" "}
                        {formatINR(Math.round(mp.maxPricePerQuintal * factor))}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-0.5 rounded-md px-2 py-0.5 text-[11px] font-bold whitespace-nowrap",
                        up ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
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
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold",
                        stStyle.badgeClass
                      )}
                    >
                      <span className={cn("h-1.5 w-1.5 rounded-full", stStyle.dotClass)} />
                      {stStyle.label}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold",
                        trStyle.badgeClass
                      )}
                    >
                      <Globe2 className="h-2.5 w-2.5" />
                      {mp.exportStatus ?? trStyle.shortLabel}
                    </span>
                  </div>

                  {(mp.exportDestinations || mp.importFrom) && (
                    <div className="mt-2 space-y-0.5 text-[10px] leading-snug text-orchard-900/65">
                      {mp.exportDestinations && (
                        <p>
                          <strong className="text-sky-900">Export:</strong> {mp.exportDestinations}
                        </p>
                      )}
                      {mp.importFrom && (
                        <p>
                          <strong className="text-purple-900">Import:</strong> {mp.importFrom}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-orchard-100 pt-2.5 text-[11px]">
                  <span className="font-semibold text-orchard-900/60 tabular-nums">
                    {mp.arrivalTonnes ?? 0} t/day · {mp.demandLevel ?? "Steady"}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuickAlert(mp)}
                    className="inline-flex items-center gap-1 rounded-lg border border-orchard-200 px-2 py-1 text-[10px] font-bold text-orchard-800 transition hover:bg-orchard-50"
                  >
                    <BellPlus className="h-3 w-3" />
                    Watch
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* State-by-State Mandi Status Overview */}
      <section className="card mt-6 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-orchard-950">
              <MapPin className="h-5 w-5 text-orchard-700" />
              State-by-State Mandi Status ({regionStateSummaries.length} States/UTs)
            </h2>
            <p className="text-xs text-orchard-900/60">
              Click any state card to filter all charts, trends, and mandis below.
            </p>
          </div>
          {(state !== "all" || regionFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setState("all");
                setRegionFilter("all");
              }}
              className="btn-secondary w-fit text-xs"
            >
              Show All 31 States / UTs
            </button>
          )}
        </div>

        {/* Region Filter Tabs */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setRegionFilter("all");
              setState("all");
            }}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-bold transition",
              regionFilter === "all"
                ? "border-orchard-700 bg-orchard-700 text-white"
                : "border-orchard-200 bg-white text-orchard-800 hover:bg-orchard-50"
            )}
          >
            All India ({allStateSummaries.length})
          </button>
          {INDIAN_REGIONS.map((region) => {
            const count = allStateSummaries.filter((s) => s.region === region).length;
            return (
              <button
                key={region}
                type="button"
                onClick={() => {
                  setRegionFilter(region);
                  setState("all");
                }}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-bold transition",
                  regionFilter === region
                    ? "border-orchard-700 bg-orchard-700 text-white"
                    : "border-orchard-200 bg-white text-orchard-800 hover:bg-orchard-50"
                )}
              >
                {region} ({count})
              </button>
            );
          })}
        </div>

        {/* Interactive State Cards */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {regionStateSummaries.map((st) => {
            const selected = state === st.state;
            const style = MANDI_STATUS_STYLE[st.dominantStatus];
            const up = st.avgDeltaPct >= 0;
            const displayModal = Math.round(st.avgModalPerQuintal * factor);
            return (
              <button
                key={st.state}
                type="button"
                onClick={() => setState(selected ? "all" : st.state)}
                className={cn(
                  "rounded-2xl border p-3.5 text-left transition",
                  selected
                    ? "border-orchard-700 bg-orchard-50 ring-2 ring-orchard-500/20"
                    : "border-orchard-200/80 bg-white hover:border-orchard-400 hover:bg-orchard-50/40"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-orchard-950">{st.state}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-orchard-900/45">
                      {st.region} · {st.mandiCount} {st.mandiCount === 1 ? "mandi" : "mandis"}
                    </p>
                  </div>
                  <span className={cn("mt-1 h-2.5 w-2.5 shrink-0 rounded-full", style.dotClass)} />
                </div>

                <div className="mt-2.5 flex items-baseline justify-between gap-1 tabular-nums">
                  <p className="text-base font-extrabold text-orchard-900">
                    {formatINR(displayModal)}
                    <span className="text-[10px] font-semibold text-orchard-900/50">
                      /{unit === "kg" ? "kg" : "qtl"}
                    </span>
                  </p>
                  <span
                    className={cn(
                      "inline-flex items-center text-[11px] font-bold",
                      up ? "text-emerald-700" : "text-red-600"
                    )}
                  >
                    {up ? "+" : ""}
                    {st.avgDeltaPct.toFixed(1)}%
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between gap-1 text-[10px]">
                  <span className={cn("rounded-md border px-1.5 py-0.5 font-bold", style.badgeClass)}>
                    {st.dominantStatus}
                  </span>
                  <span className="font-semibold text-orchard-900/55 tabular-nums">
                    {st.totalArrivalsTonnes} t/day
                  </span>
                </div>
                <p className="mt-1.5 truncate text-[10px] text-orchard-900/55">
                  Top: {st.topVariety}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filters & Trend Segmented Tabs */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-[210px] flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-700/60" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mandi, APMC code, state..."
              className="input pl-9"
            />
          </div>
          <select
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="input w-auto min-w-[160px]"
          >
            <option value="all">All states (31)</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={variety}
            onChange={(e) => setVariety(e.target.value)}
            className="input w-auto min-w-[150px]"
          >
            <option value="all">All varieties</option>
            {MANGO_VARIETIES.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | MandiStatus)}
            className="input w-auto min-w-[145px]"
          >
            <option value="all">All statuses</option>
            {MANDI_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <select
            value={tradeFilter}
            onChange={(e) => setTradeFilter(e.target.value as "all" | TradeType)}
            className="input w-auto min-w-[165px]"
          >
            <option value="all">All export / import</option>
            {TRADE_TYPE_OPTIONS.map((tt) => (
              <option key={tt} value={tt}>
                {tt}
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
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-orchard-900">
              Min / Modal / Max Comparison ({unit === "kg" ? "₹/kg" : "₹/quintal"})
            </h2>
            {filtered.length > 14 && (
              <p className="text-xs text-orchard-900/55">
                Showing top 14 highest-arrival mandis. Pick a state card above to compare every mandi in that state.
              </p>
            )}
          </div>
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
        <div id="all-india-mandi-table" className="card overflow-hidden lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-orchard-100 bg-orchard-50/40 px-4 py-3 text-xs">
            <p className="font-bold text-orchard-900">
              Showing {filtered.length} {filtered.length === 1 ? "mandi" : "mandis"}
              {state !== "all" ? ` in ${state}` : regionFilter !== "all" ? ` in ${regionFilter} India` : " across India"}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {statusFilter !== "all" && (
                <span className="font-semibold text-orchard-700">Status: {statusFilter}</span>
              )}
              {tradeFilter !== "all" && (
                <span className="font-semibold text-sky-800">Trade: {tradeFilter}</span>
              )}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-orchard-100 bg-orchard-50/70 text-[11px] font-bold uppercase tracking-wider text-orchard-800">
                <tr>
                  <th className="px-4 py-3">Mandi / State</th>
                  <th className="px-4 py-3">Variety</th>
                  <th className="px-4 py-3">Status / Demand</th>
                  <th className="px-4 py-3">Export / Import</th>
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
                    <td colSpan={10} className="px-4 py-8 text-center text-xs text-orchard-900/55">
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
                    const stStyle = MANDI_STATUS_STYLE[mp.mandiStatus ?? "Open"];
                    const tradeType: TradeType = mp.tradeType ?? "Domestic";
                    const trStyle = TRADE_TYPE_STYLE[tradeType];
                    return (
                      <tr key={mp.id} className="hover:bg-orchard-50/40">
                        <td className="px-4 py-3.5">
                          <p className="font-bold text-orchard-900">{mp.market}</p>
                          <p className="text-xs text-orchard-900/55">
                            {mp.taluk ? `${mp.taluk}, ` : ""}
                            {mp.district}, {mp.state}
                            {mp.apmcCode ? ` · ${mp.apmcCode}` : ""}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge tone="yellow">{mp.variety}</Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap",
                              stStyle.badgeClass
                            )}
                          >
                            <span className={cn("h-1.5 w-1.5 rounded-full", stStyle.dotClass)} />
                            {stStyle.label}
                          </span>
                          <p className="mt-1 text-[10px] text-orchard-900/55 tabular-nums whitespace-nowrap">
                            {mp.arrivalTonnes ?? 0} t/day · {mp.demandLevel ?? "Steady"} demand
                          </p>
                        </td>
                        <td className="min-w-[160px] px-4 py-3.5">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap",
                              trStyle.badgeClass
                            )}
                          >
                            <Globe2 className="h-2.5 w-2.5" />
                            {mp.exportStatus ?? trStyle.shortLabel}
                          </span>
                          {mp.exportDestinations && (
                            <p className="mt-1 text-[10px] leading-snug text-sky-900/80">
                              Out: {mp.exportDestinations}
                            </p>
                          )}
                          {mp.importFrom && (
                            <p className="mt-0.5 text-[10px] leading-snug text-purple-900/80">
                              In: {mp.importFrom}
                            </p>
                          )}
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
                          <Badge
                            tone={
                              mp.source.startsWith("USER IMPORT")
                                ? "green"
                                : mp.freshness === "demo_recent"
                                ? "green"
                                : "yellow"
                            }
                          >
                            <Clock className="h-3 w-3" />
                            {mp.source.startsWith("USER IMPORT")
                              ? "CSV Import"
                              : mp.freshness === "demo_recent"
                              ? "Sample · Recent"
                              : "Sample · Stale"}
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
