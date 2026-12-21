"use client";

import { useState } from "react";
import {
  AlertCircle,
  Award,
  FileCheck2,
  Globe2,
  Plane,
  Plus,
} from "lucide-react";
import { useAdvancedStore } from "@/lib/advanced-store";
import { MANGO_VARIETIES } from "@/lib/demo-data";
import type { ExportDocumentItem, ExportOrderItem } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

const COUNTRIES = ["UAE", "EU", "USA", "UK", "JAPAN"];

export default function ExportsPage() {
  const {
    exportOrders,
    certificates,
    createExportOrder,
    updateExportDocStatus,
    addCertificate,
  } = useAdvancedStore();

  const [buyerCompany, setBuyerCompany] = useState("");
  const [country, setCountry] = useState("UAE");
  const [port, setPort] = useState("Dubai Air Cargo");
  const [variety, setVariety] = useState<string>("Alphonso");
  const [qtyKg, setQtyKg] = useState(1000);
  const [incoterms, setIncoterms] = useState<ExportOrderItem["incoterms"]>("CIF");
  const [mode, setMode] = useState<"air" | "sea">("air");
  const [valueUsd, setValueUsd] = useState(5500);

  // Certificate form
  const [certType, setCertType] = useState("Phytosanitary Certificate");
  const [certNumber, setCertNumber] = useState("");
  const [certAuthority, setCertAuthority] = useState("DPPQS / APEDA");
  const [certExportNum, setCertExportNum] = useState(exportOrders[0]?.exportNumber ?? "EXP-2026-4410");

  function handleCreateExport(e: React.FormEvent) {
    e.preventDefault();
    if (!buyerCompany.trim()) return;
    createExportOrder({
      buyerCompany: buyerCompany.trim(),
      destinationCountry: country,
      destinationPort: port.trim() || country,
      variety,
      quantityKg: qtyKg,
      incoterms,
      transportMode: mode,
      declaredValueUsd: valueUsd,
    });
    setBuyerCompany("");
  }

  function handleAddCert(e: React.FormEvent) {
    e.preventDefault();
    if (!certNumber.trim()) return;
    addCertificate({
      exportNumber: certExportNum,
      certificateType: certType,
      certificateNumber: certNumber.trim(),
      issuingAuthority: certAuthority.trim(),
      issuedOn: new Date().toISOString().slice(0, 10),
      validUntil: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
    });
    setCertNumber("");
  }

  return (
    <div className="container-app py-8 sm:py-10">
      <div className="border-b border-orchard-200/70 pb-6">
        <Badge tone="yellow" className="mb-2">
          <Globe2 className="h-3 w-3" /> Global Trade Workspace
        </Badge>
        <h1 className="text-3xl font-extrabold text-orchard-900 sm:text-4xl">
          Export Orders, Certificates & Documentation
        </h1>
        <p className="mt-1.5 text-sm text-orchard-900/65">
          Manage HS 08045020 shipments, destination compliance checklists, phytosanitary certificates,
          and document review status.
        </p>
      </div>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-mango-300 bg-mango-50 p-4 text-xs text-mango-900">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-mango-700" />
        <p>
          <strong>Compliance notice:</strong> Destination checklists (UAE, EU, USA, UK, Japan) are
          informational starters only. Always verify current import rules against official{" "}
          <strong>APEDA</strong>, <strong>DGFT</strong>, and importing-country plant quarantine
          authorities.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Export Orders & Document Checklists */}
        <div className="space-y-5 lg:col-span-8">
          {exportOrders.map((exp) => {
            const requiredDocs = exp.documents.filter((d) => d.required);
            const verifiedCount = requiredDocs.filter((d) => d.status === "verified").length;
            const pct = requiredDocs.length
              ? Math.round((verifiedCount / requiredDocs.length) * 100)
              : 0;
            return (
              <div key={exp.id} className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orchard-100 bg-orchard-50/70 px-5 py-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-base font-extrabold text-orchard-900">
                        {exp.exportNumber}
                      </span>
                      <Badge tone={exp.status === "certified" ? "green" : "yellow"} className="capitalize">
                        {exp.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-orchard-900/65">
                      {exp.buyerCompany} → <strong>{exp.destinationCountry}</strong> ({exp.destinationPort})
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="inline-flex items-center gap-1 font-bold text-orchard-900">
                      <Plane className="h-3.5 w-3.5 text-orchard-600" />
                      {exp.quantityKg} kg {exp.variety} · {exp.incoterms} · {exp.transportMode.toUpperCase()}
                    </p>
                    <p className="text-orchard-900/55">
                      HS {exp.hsCode} · USD {exp.declaredValueUsd.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="p-5">
                  <div className="mb-3 flex items-center justify-between text-xs">
                    <span className="font-bold text-orchard-800">
                      Compliance Checklist Progress
                    </span>
                    <span className="font-extrabold text-orchard-900">
                      {verifiedCount}/{requiredDocs.length} required verified ({pct}%)
                    </span>
                  </div>
                  <div className="mb-4 h-2 overflow-hidden rounded-full bg-orchard-100">
                    <div className="h-full bg-orchard-600 transition-all" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="space-y-2.5">
                    {exp.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orchard-100 px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <FileCheck2 className="h-4 w-4 text-orchard-600" />
                          <div>
                            <p className="font-bold text-orchard-900">
                              {doc.title} {doc.required && <span className="text-red-500">*</span>}
                            </p>
                            {doc.referenceNumber && (
                              <p className="text-[11px] text-orchard-900/55">
                                Ref: {doc.referenceNumber}
                              </p>
                            )}
                          </div>
                        </div>

                        <select
                          value={doc.status}
                          onChange={(e) =>
                            updateExportDocStatus(
                              exp.id,
                              doc.id,
                              e.target.value as ExportDocumentItem["status"]
                            )
                          }
                          className="rounded-lg border border-orchard-200 bg-white px-2.5 py-1 text-[11px] font-bold text-orchard-900"
                        >
                          <option value="missing">Missing</option>
                          <option value="uploaded">Uploaded</option>
                          <option value="under_review">Under Review</option>
                          <option value="verified">Verified</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Side Forms: New Export Order + Certificates */}
        <div className="space-y-6 lg:col-span-4">
          <form onSubmit={handleCreateExport} className="card p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-orchard-900">
              <Plus className="h-4 w-4 text-orchard-600" />
              New Export Order
            </h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="label">Overseas Buyer Company *</label>
                <input
                  required
                  value={buyerCompany}
                  onChange={(e) => setBuyerCompany(e.target.value)}
                  placeholder="e.g., FreshMed Imports Ltd."
                  className="input text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="label">Destination</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="input text-xs"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Port / Airport</label>
                  <input value={port} onChange={(e) => setPort(e.target.value)} className="input text-xs" />
                </div>
                <div>
                  <label className="label">Variety</label>
                  <select
                    value={variety}
                    onChange={(e) => setVariety(e.target.value)}
                    className="input text-xs"
                  >
                    {MANGO_VARIETIES.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Quantity (kg)</label>
                  <input
                    type="number"
                    min={100}
                    value={qtyKg}
                    onChange={(e) => setQtyKg(Number(e.target.value))}
                    className="input text-xs"
                  />
                </div>
                <div>
                  <label className="label">Incoterms</label>
                  <select
                    value={incoterms}
                    onChange={(e) => setIncoterms(e.target.value as typeof incoterms)}
                    className="input text-xs"
                  >
                    <option>FOB</option>
                    <option>CIF</option>
                    <option>EXW</option>
                    <option>DDP</option>
                    <option>FCA</option>
                  </select>
                </div>
                <div>
                  <label className="label">Mode</label>
                  <select
                    value={mode}
                    onChange={(e) => setMode(e.target.value as "air" | "sea")}
                    className="input text-xs"
                  >
                    <option value="air">Air Freight</option>
                    <option value="sea">Sea Reefer</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Declared Value (USD)</label>
                <input
                  type="number"
                  min={1}
                  value={valueUsd}
                  onChange={(e) => setValueUsd(Number(e.target.value))}
                  className="input text-xs"
                />
              </div>
              <button type="submit" className="btn-primary w-full text-xs">
                Create Export Order & Checklist
              </button>
            </div>
          </form>

          {/* Quality Certificates */}
          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-orchard-900">
              <Award className="h-4 w-4 text-mango-600" />
              Quality Certificates
            </h2>
            <div className="mt-3 space-y-2.5">
              {certificates.map((c) => (
                <div key={c.id} className="rounded-xl border border-orchard-100 bg-orchard-50/40 p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-orchard-900">{c.certificateType}</span>
                    <Badge tone={c.status === "verified" ? "green" : "yellow"} className="capitalize">
                      {c.status}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-orchard-900/65">
                    #{c.certificateNumber} · {c.issuingAuthority}
                  </p>
                  <p className="text-[11px] text-orchard-900/50">
                    Valid until {formatDate(c.validUntil)} · {c.exportNumber}
                  </p>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddCert} className="mt-4 space-y-2.5 border-t border-orchard-100 pt-4">
              <input
                value={certType}
                onChange={(e) => setCertType(e.target.value)}
                placeholder="Certificate type"
                className="input text-xs"
              />
              <input
                required
                value={certNumber}
                onChange={(e) => setCertNumber(e.target.value)}
                placeholder="Certificate number *"
                className="input text-xs"
              />
              <input
                value={certAuthority}
                onChange={(e) => setCertAuthority(e.target.value)}
                placeholder="Issuing authority"
                className="input text-xs"
              />
              <select
                value={certExportNum}
                onChange={(e) => setCertExportNum(e.target.value)}
                className="input text-xs"
              >
                {exportOrders.map((e) => (
                  <option key={e.id} value={e.exportNumber}>
                    {e.exportNumber}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn-secondary w-full text-xs">
                Log Certificate Record
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
