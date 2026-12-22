"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Copy,
  Package,
  Snowflake,
  Trash2,
  Truck,
} from "lucide-react";
import { INDIAN_STATES, MANGO_VARIETIES } from "@/lib/demo-data";
import { ReadInLanguageBar } from "@/components/ui/ReadInLanguageBar";
import { useI18n } from "@/lib/i18n";
import { getFeaturesHubPack } from "@/lib/i18n/features-hub";
import { useStore } from "@/lib/store";
import { cn, formatDateTime, formatINR } from "@/lib/utils";

type RequestType = "sample_box" | "bulk_freight";
type GradeOption = "Export A+" | "Grade A" | "Grade B" | "Processing";

interface WholesaleQuoteRequest {
  id: string;
  requestNumber: string;
  type: RequestType;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  destinationCity: string;
  variety: string;
  grade: GradeOption;
  quantityKg: number;
  coldChainPreferred: boolean;
  targetDate: string;
  notes: string;
  exFarmEstimate: number;
  coldChainEstimate: number;
  status: "Pending Review" | "Quote Ready";
  createdAt: string;
}

const STORAGE_KEY = "mango-market-wholesale-quotes-v1";

const BASE_RATE_BY_GRADE: Record<GradeOption, number> = {
  "Export A+": 310,
  "Grade A": 235,
  "Grade B": 165,
  Processing: 115,
};

const FREIGHT_PER_KG: Record<RequestType, { exFarm: number; coldChain: number }> = {
  sample_box: { exFarm: 0, coldChain: 45 },
  bulk_freight: { exFarm: 0, coldChain: 18 },
};

const SAMPLE_PRESETS = [2, 5] as const;

export default function WholesalePage() {
  const { marketPrices, pushToast } = useStore();
  const { locale, meta } = useI18n();
  const pack = getFeaturesHubPack(locale);
  const isKn = locale === "kn";

  const [requests, setRequests] = useState<WholesaleQuoteRequest[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [type, setType] = useState<RequestType>("bulk_freight");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [destinationCity, setDestinationCity] = useState("Mumbai");
  const [variety, setVariety] = useState<string>(MANGO_VARIETIES[0]);
  const [grade, setGrade] = useState<GradeOption>("Export A+");
  const [quantityKg, setQuantityKg] = useState<number>(2000);
  const [coldChainPreferred, setColdChainPreferred] = useState(true);
  const [targetDate, setTargetDate] = useState(() =>
    new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as WholesaleQuoteRequest[];
        if (Array.isArray(parsed)) setRequests(parsed);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    } catch {
      // ignore storage errors
    }
  }, [hydrated, requests]);

  const benchmarkKgRate = useMemo(() => {
    const match = marketPrices.find(
      (mp) => mp.variety.toLowerCase() === variety.toLowerCase()
    );
    if (match) {
      const gradeAdj =
        grade === "Export A+" ? 1.25 : grade === "Grade A" ? 1 : grade === "Grade B" ? 0.78 : 0.56;
      return Math.round((match.modalPricePerQuintal / 100) * gradeAdj);
    }
    return BASE_RATE_BY_GRADE[grade];
  }, [grade, marketPrices, variety]);

  const bulkDiscountPct = useMemo(() => {
    if (type === "sample_box") return 0;
    if (quantityKg >= 10000) return 14;
    if (quantityKg >= 5000) return 10;
    if (quantityKg >= 1500) return 6;
    return 3;
  }, [quantityKg, type]);

  const effectiveUnitPrice = Math.round(benchmarkKgRate * (1 - bulkDiscountPct / 100));
  const packagingPerKg = type === "sample_box" ? 35 : 10;
  const exFarmTotal = Math.round(quantityKg * (effectiveUnitPrice + packagingPerKg));
  const coldChainFreight =
    type === "sample_box"
      ? 240 + quantityKg * FREIGHT_PER_KG.sample_box.coldChain
      : Math.max(8500, quantityKg * FREIGHT_PER_KG.bulk_freight.coldChain);
  const coldChainTotal = exFarmTotal + coldChainFreight;

  function switchType(nextType: RequestType) {
    setType(nextType);
    if (nextType === "sample_box") {
      setQuantityKg(5);
    } else if (quantityKg < 500) {
      setQuantityKg(2000);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!companyName.trim() || !contactName.trim() || !email.trim()) {
      pushToast({
        title: "Fill in company name, contact name, and email",
        variant: "warning",
      });
      return;
    }

    const reqNum =
      type === "sample_box"
        ? `SMP-${String(1000 + requests.length + 1)}`
        : `BLK-${String(4000 + requests.length + 1)}`;

    const nextReq: WholesaleQuoteRequest = {
      id: `wq-${Date.now()}`,
      requestNumber: reqNum,
      type,
      companyName: companyName.trim(),
      contactName: contactName.trim(),
      email: email.trim(),
      phone: phone.trim() || "Not provided",
      destinationCity: destinationCity.trim() || "Mumbai",
      variety,
      grade,
      quantityKg,
      coldChainPreferred,
      targetDate,
      notes: notes.trim(),
      exFarmEstimate: exFarmTotal,
      coldChainEstimate: coldChainTotal,
      status: type === "sample_box" ? "Quote Ready" : "Pending Review",
      createdAt: new Date().toISOString(),
    };

    setRequests((prev) => [nextReq, ...prev]);
    setNotes("");
    pushToast({
      title: `${type === "sample_box" ? "Sample box" : "Bulk freight"} request logged (${reqNum})`,
      description: "Saved locally in your wholesale request tracker (demo desk).",
      variant: "success",
    });
  }

  function handleDuplicate(req: WholesaleQuoteRequest) {
    const copy: WholesaleQuoteRequest = {
      ...req,
      id: `wq-${Date.now()}`,
      requestNumber: `${req.type === "sample_box" ? "SMP" : "BLK"}-${String(
        5000 + requests.length + 1
      )}`,
      status: "Pending Review",
      createdAt: new Date().toISOString(),
    };
    setRequests((prev) => [copy, ...prev]);
    pushToast({
      title: `Duplicated as ${copy.requestNumber}`,
      variant: "info",
    });
  }

  function handleDelete(id: string) {
    setRequests((prev) => prev.filter((r) => r.id !== id));
    pushToast({ title: "Request removed from tracker", variant: "info" });
  }

  return (
    <div dir={meta.dir} className="container-app py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-orchard-200/70 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-mango-700">
            {isKn
              ? "B2B ವ್ಯಾಪಾರ ವಿಭಾಗ · ಹೋಟೆಲ್, ಚಿಲ್ಲರೆ ಮತ್ತು ರಫ್ತು"
              : locale === "en"
              ? "B2B Trade Desk · Restaurants, Retailers & Exporters"
              : pack.features.wholesale.subtitle}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-orchard-950 sm:text-4xl">
            {isKn
              ? "ಹೋಲ್‌ಸೇಲ್ ಕೋಟೇಷನ್ & ಸ್ಯಾಂಪಲ್ ಬಾಕ್ಸ್"
              : locale === "en"
              ? "Wholesale Bulk Quotes & Sample Boxes"
              : pack.features.wholesale.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-orchard-900/65">
            {locale === "en"
              ? "Compare Ex-Farm pickup versus Cold-Chain delivered pricing side-by-side, request a 2 kg or 5 kg tasting box, or submit a multi-ton freight quote."
              : pack.features.wholesale.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/market-prices" className="btn-secondary text-xs">
            {pack.features.profit.secondary}
          </Link>
          <Link href="/tools" className="btn-primary text-xs">
            {pack.features.profit.cta}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <ReadInLanguageBar
        className="mt-5"
        title={pack.features.wholesale.title}
        nativeText={locale === "en" ? undefined : pack.features.wholesale.description}
        readText="Request a 2 kg or 5 kg tasting sample box or a multi-ton freight quote between 500 kg and 25,000 kg. Compare Ex-Farm pickup versus Cold-Chain delivered pricing side-by-side and track saved requests in your browser."
      />

      {/* Main Split Layout */}
      <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Request Form */}
        <form onSubmit={handleSubmit} className="card space-y-5 p-6 lg:col-span-7">
          {/* Request Type Switcher */}
          <div>
            <span className="label">{isKn ? "ವಿನಂತಿಯ ಪ್ರಕಾರ" : "Request Type"}</span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => switchType("bulk_freight")}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-3.5 text-left transition",
                  type === "bulk_freight"
                    ? "border-orchard-700 bg-orchard-700 text-white"
                    : "border-orchard-200 bg-white text-orchard-900 hover:bg-orchard-50"
                )}
              >
                <Truck className="h-5 w-5 shrink-0" />
                <div>
                  <p className="text-sm font-extrabold">
                    {isKn ? "ದೊಡ್ಡ ಪ್ರಮಾಣದ ಸಾಗಣೆ ಕೋಟೇಷನ್" : "Multi-Ton Freight Quote"}
                  </p>
                  <p
                    className={cn(
                      "text-[11px]",
                      type === "bulk_freight" ? "text-white/80" : "text-orchard-900/60"
                    )}
                  >
                    {isKn ? "500 ಕೆಜಿ – 25,000 ಕೆಜಿ (ರಿಯಾಯಿತಿ ಲಭ್ಯ)" : "500 kg – 25,000 kg with volume discount"}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => switchType("sample_box")}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-3.5 text-left transition",
                  type === "sample_box"
                    ? "border-orchard-700 bg-orchard-700 text-white"
                    : "border-orchard-200 bg-white text-orchard-900 hover:bg-orchard-50"
                )}
              >
                <Package className="h-5 w-5 shrink-0" />
                <div>
                  <p className="text-sm font-extrabold">Tasting Sample Box</p>
                  <p
                    className={cn(
                      "text-[11px]",
                      type === "sample_box" ? "text-white/80" : "text-orchard-900/60"
                    )}
                  >
                    2 kg or 5 kg Brix &amp; aroma evaluation
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Buyer Details */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ws-company" className="label">
                Company / Kitchen Name *
              </label>
              <input
                id="ws-company"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g., Deccan Fresh Exports"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="ws-contact" className="label">
                Buyer Contact Name *
              </label>
              <input
                id="ws-contact"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="e.g., Rohan Kulkarni"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="ws-email" className="label">
                Work Email *
              </label>
              <input
                id="ws-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="procurement@company.com"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="ws-phone" className="label">
                Phone / WhatsApp
              </label>
              <input
                id="ws-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98200 00000"
                className="input"
              />
            </div>
          </div>

          {/* Lot Spec */}
          <div className="grid grid-cols-1 gap-4 border-t border-orchard-100 pt-4 sm:grid-cols-3">
            <div>
              <label htmlFor="ws-variety" className="label">
                Mango Variety
              </label>
              <select
                id="ws-variety"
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
              <label htmlFor="ws-grade" className="label">
                Quality Grade
              </label>
              <select
                id="ws-grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value as GradeOption)}
                className="input"
              >
                <option value="Export A+">Export A+</option>
                <option value="Grade A">Grade A</option>
                <option value="Grade B">Grade B</option>
                <option value="Processing">Processing</option>
              </select>
            </div>
            <div>
              <label htmlFor="ws-city" className="label">
                Delivery City / Port
              </label>
              <input
                id="ws-city"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="Mumbai / JNPT / Bengaluru"
                className="input"
              />
            </div>
          </div>

          {/* Volume */}
          {type === "sample_box" ? (
            <div>
              <span className="label">Sample Box Size</span>
              <div className="flex gap-2">
                {SAMPLE_PRESETS.map((kg) => (
                  <button
                    key={kg}
                    type="button"
                    onClick={() => setQuantityKg(kg)}
                    className={cn(
                      "flex-1 rounded-xl border py-2.5 text-sm font-extrabold transition tabular-nums",
                      quantityKg === kg
                        ? "border-orchard-700 bg-orchard-700 text-white"
                        : "border-orchard-200 bg-white text-orchard-900 hover:bg-orchard-50"
                    )}
                  >
                    {kg} kg Tasting Box
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="ws-qty" className="label mb-0">
                  Estimated Freight Volume
                </label>
                <span className="text-sm font-extrabold text-orchard-900 tabular-nums">
                  {quantityKg.toLocaleString("en-IN")} kg (
                  {(quantityKg / 1000).toFixed(1)} MT) · {bulkDiscountPct}% volume tier
                </span>
              </div>
              <input
                id="ws-qty"
                type="range"
                min={500}
                max={25000}
                step={250}
                value={quantityKg}
                onChange={(e) => setQuantityKg(Number(e.target.value))}
                className="mt-3 w-full accent-orchard-700"
              />
              <div className="mt-2.5 flex flex-wrap gap-2">
                {[500, 1500, 5000, 10000, 20000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setQuantityKg(val)}
                    className="rounded-lg bg-mango-50 px-2.5 py-1 text-xs font-semibold text-orchard-900 transition hover:bg-mango-100 tabular-nums"
                  >
                    {val >= 1000 ? `${val / 1000} MT` : `${val} kg`}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ws-date" className="label">
                Target Dispatch Date
              </label>
              <input
                id="ws-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="input"
              />
            </div>
            <div className="flex items-end pb-1.5">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-orchard-900">
                <input
                  type="checkbox"
                  checked={coldChainPreferred}
                  onChange={(e) => setColdChainPreferred(e.target.checked)}
                  className="h-4 w-4 rounded accent-orchard-700"
                />
                <Snowflake className="h-4 w-4 text-sky-600" />
                Prefer Cold-Chain Reefer Delivery
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="ws-notes" className="label">
              Packaging, Vapor Heat Treatment or Brix Requirements
            </label>
            <textarea
              id="ws-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., 4 kg export cartons, APEDA phytosanitary certificate, 19°+ Brix..."
              className="input"
            />
          </div>

          <button type="submit" className="btn-primary w-full py-3 text-sm">
            <Building2 className="h-4 w-4" />
            Submit {type === "sample_box" ? "Sample Box Request" : "Bulk Freight Quote Request"}
          </button>
        </form>

        {/* Side-by-Side Cost Comparison Preview */}
        <div className="space-y-5 lg:col-span-5">
          <div className="card bg-orchard-950 p-6 text-white">
            <p className="text-xs font-bold uppercase tracking-wider text-mango-300">
              Instant Estimate · Sample Mandi Benchmark
            </p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-white">
              {variety} · {grade} ({quantityKg.toLocaleString("en-IN")} kg)
            </h2>
            <p className="mt-1 text-xs text-white/65">
              Unit rate after {bulkDiscountPct}% bulk tier:{" "}
              <strong className="text-mango-300 tabular-nums">
                {formatINR(effectiveUnitPrice)}/kg
              </strong>{" "}
              (+ ₹{packagingPerKg}/kg carton pack)
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div
                className={cn(
                  "rounded-2xl border p-4 transition",
                  !coldChainPreferred
                    ? "border-mango-400 bg-white/10"
                    : "border-white/15 bg-white/5"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-mango-200">Ex-Farm Pickup</span>
                  {!coldChainPreferred && (
                    <CheckCircle2 className="h-4 w-4 text-mango-300" />
                  )}
                </div>
                <p className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums">
                  {formatINR(exFarmTotal)}
                </p>
                <p className="mt-1 text-[11px] text-white/65 tabular-nums">
                  {formatINR(Math.round(exFarmTotal / quantityKg))}/kg landed at farm gate
                </p>
                <p className="mt-2 text-[11px] text-white/75">
                  Arrange your own truck pickup from orchard packhouse.
                </p>
              </div>

              <div
                className={cn(
                  "rounded-2xl border p-4 transition",
                  coldChainPreferred
                    ? "border-mango-400 bg-white/10"
                    : "border-white/15 bg-white/5"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-200">
                    <Snowflake className="h-3.5 w-3.5" />
                    Cold-Chain Delivered
                  </span>
                  {coldChainPreferred && (
                    <CheckCircle2 className="h-4 w-4 text-mango-300" />
                  )}
                </div>
                <p className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums">
                  {formatINR(coldChainTotal)}
                </p>
                <p className="mt-1 text-[11px] text-white/65 tabular-nums">
                  {formatINR(Math.round(coldChainTotal / quantityKg))}/kg incl.{" "}
                  {formatINR(coldChainFreight)} reefer
                </p>
                <p className="mt-2 text-[11px] text-white/75">
                  12–13°C reefer transit to {destinationCity || "your city"}.
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-4 text-xs text-white/70">
              <span>Origin clusters: {INDIAN_STATES.slice(0, 4).join(", ")}</span>
              <Link href="/exports" className="font-bold text-mango-300 hover:underline">
                Export docs →
              </Link>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-extrabold text-orchard-950">
              What&apos;s included in every B2B dispatch
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-orchard-900/75">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orchard-700" />
                <span>Carbide-free orchard lot with Brix &amp; defect sampling notes</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orchard-700" />
                <span>Ventilated corrugated export boxes or crate pallets on request</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orchard-700" />
                <span>Demo estimate only — saved locally until live trade desk sync</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Saved Request Tracker */}
      <section className="card mt-8 overflow-hidden">
        <div className="flex items-center justify-between border-b border-orchard-100 px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-orchard-950">
              Saved Quote &amp; Sample Requests ({requests.length})
            </h2>
            <p className="text-xs text-orchard-900/60">
              Persisted in your browser so you can duplicate or compare quotes anytime.
            </p>
          </div>
        </div>

        {requests.length === 0 ? (
          <div className="p-8 text-center text-sm text-orchard-900/60">
            No wholesale quotes or sample box requests logged yet. Submit the form above to track
            your first quote.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-orchard-100 bg-orchard-50/70 text-[11px] font-bold uppercase tracking-wider text-orchard-800">
                <tr>
                  <th className="px-5 py-3">Ref #</th>
                  <th className="px-5 py-3">Buyer / Type</th>
                  <th className="px-5 py-3">Lot</th>
                  <th className="px-5 py-3 text-right">Ex-Farm</th>
                  <th className="px-5 py-3 text-right">Cold-Chain</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orchard-100">
                {requests.map((r) => (
                  <tr key={r.id} className="hover:bg-orchard-50/40">
                    <td className="px-5 py-3.5 font-extrabold text-orchard-950 tabular-nums">
                      {r.requestNumber}
                      <p className="text-[10px] font-medium text-orchard-900/50">
                        {formatDateTime(r.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-orchard-900">{r.companyName}</p>
                      <p className="text-xs text-orchard-900/60">
                        {r.type === "sample_box" ? "Tasting Sample Box" : "Bulk Freight"} ·{" "}
                        {r.destinationCity}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-orchard-900/80 tabular-nums">
                      <span className="font-bold text-orchard-950">{r.variety}</span> ({r.grade})
                      <br />
                      {r.quantityKg.toLocaleString("en-IN")} kg · Dispatch {r.targetDate}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-orchard-900 tabular-nums">
                      {formatINR(r.exFarmEstimate)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-extrabold text-orchard-950 tabular-nums">
                      {formatINR(r.coldChainEstimate)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          "text-xs font-bold",
                          r.status === "Quote Ready" ? "text-emerald-700" : "text-amber-800"
                        )}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDuplicate(r)}
                          title="Duplicate quote request"
                          className="rounded-lg p-1.5 text-orchard-700 hover:bg-orchard-100"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(r.id)}
                          title="Delete quote request"
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
