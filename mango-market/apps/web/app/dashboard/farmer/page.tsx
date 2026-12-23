"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Check,
  Gavel,
  IndianRupee,
  Package,
  PauseCircle,
  PlayCircle,
  Plus,
  Sprout,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { INDIAN_STATES, MANGO_VARIETIES } from "@/lib/demo-data";
import type { MangoGrade } from "@/lib/types";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { FarmerMandiTrends } from "@/components/market/FarmerMandiTrends";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { formatINR } from "@/lib/utils";

const IMAGE_CHOICES = [
  { label: "Alphonso Crate", value: "/images/alphonso.jpg" },
  { label: "Gir Kesar Tray", value: "/images/kesar.jpg" },
  { label: "Banganapalli Board", value: "/images/banganapalli.jpg" },
  { label: "Dashehari Basket", value: "/images/dashehari.jpg" },
  { label: "Langra Harvest", value: "/images/langra.jpg" },
  { label: "Totapuri Market", value: "/images/totapuri.jpg" },
];

export default function FarmerDashboardPage() {
  const {
    listings,
    bids,
    marketPrices,
    createListing,
    updateListing,
    setListingStatus,
    deleteListing,
    respondToBid,
  } = useStore();

  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [variety, setVariety] = useState<string>("Alphonso");
  const [state, setState] = useState<string>("Maharashtra");
  const [district, setDistrict] = useState("Ratnagiri");
  const [grade, setGrade] = useState<MangoGrade>("Grade A");
  const [pricePerKg, setPricePerKg] = useState(260);
  const [quantityKg, setQuantityKg] = useState(1000);
  const [minOrderKg, setMinOrderKg] = useState(10);
  const [packaging, setPackaging] = useState("10 kg ventilated cardboard cartons");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(IMAGE_CHOICES[0].value);
  const [isOrganic, setIsOrganic] = useState(false);
  const [giTagged, setGiTagged] = useState(true);
  const [exportReady, setExportReady] = useState(false);
  const [counterDraft, setCounterDraft] = useState<Record<string, string>>({});

  // Show farmer's lots (Konkan Crown Orchards as primary demo farm + any newly added lots)
  const myLots = listings.filter((l) => l.sellerId === "seller-desai");
  const myBids = bids.filter((b) => b.sellerId === "seller-desai");
  const totalAvailableKg = myLots.reduce((s, l) => s + l.availableQuantityKg, 0);
  const inventoryValue = myLots.reduce((s, l) => s + l.availableQuantityKg * l.pricePerKg, 0);

  function handleCreateListing(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || pricePerKg <= 0 || quantityKg <= 0) return;
    createListing({
      sellerId: "seller-desai",
      title: title.trim(),
      variety,
      description:
        description.trim() ||
        `Fresh farm-direct ${variety} lot harvested in ${district}, ${state}. Naturally ripened and carbide-free.`,
      state,
      district: district.trim() || state,
      grade,
      pricePerKg,
      quantityKg,
      availableQuantityKg: quantityKg,
      minOrderKg,
      packaging,
      harvestDate: new Date().toISOString().slice(0, 10),
      availableUntil: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      isOrganic,
      giTagged,
      exportReady,
      images: [image, "/images/hero-orchard.jpg"],
      inspection: {
        brixLevel: "18.5° Bx",
        avgWeightGrams: "240–280 g",
        ripeness: "Raw / Shipping Stage",
        defectsPct: 1.0,
        inspectedBy: "Self-declared (Orchard)",
        inspectedAt: new Date().toISOString().slice(0, 10),
      },
    });
    setTitle("");
    setDescription("");
    setFormOpen(false);
  }

  return (
    <DashboardShell
      roleLabel="Farmer Workspace"
      title="Farmer Orchard Console"
      subtitle="Publish fresh harvests, adjust stock live, and negotiate bulk buyer bids."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/market-prices"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <TrendingUp className="h-4 w-4 text-mango-300" />
            All-State Mandi Rates
          </Link>
          <Link
            href="/tools"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <IndianRupee className="h-4 w-4 text-mango-300" />
            Profit Calculator
          </Link>
          <Link
            href="/crop-care#calendar"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <Sprout className="h-4 w-4 text-mango-300" />
            Care Calendar
          </Link>
          <Link
            href="/crop-care"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <Sprout className="h-4 w-4 text-mango-300" />
            Crop Care &amp; Liquids
          </Link>
          <button type="button" onClick={() => setFormOpen(true)} className="btn-mango text-xs">
            <Plus className="h-4 w-4" />
            Publish New Harvest Lot
          </button>
        </div>
      }
    >
      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="My Active Lots"
          value={myLots.filter((l) => l.status === "active").length}
          hint={`${myLots.length} total listings`}
          icon={<Sprout className="h-5 w-5" />}
        />
        <StatCard
          label="Available Harvest"
          value={`${totalAvailableKg.toLocaleString("en-IN")} kg`}
          hint="Live stock across orchard lots"
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          label="Est. Inventory Value"
          value={formatINR(inventoryValue)}
          hint="At current asking prices"
          icon={<IndianRupee className="h-5 w-5" />}
          tone="yellow"
        />
        <StatCard
          label="Incoming Bids"
          value={myBids.filter((b) => b.status === "pending").length}
          hint="Waiting for orchard response"
          icon={<Gavel className="h-5 w-5" />}
        />
      </div>

      {/* Create Listing Form Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-orchard-950/60 backdrop-blur-sm"
            onClick={() => setFormOpen(false)}
          />
          <div className="animate-fade-up relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-orchard-100 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-orchard-900">Publish New Harvest Lot</h2>
                <p className="text-xs text-orchard-900/60">
                  Immediately appears in the live demo marketplace catalogue.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1.5 hover:bg-orchard-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Listing Title *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Fresh Coastal Alphonso — Early Harvest Lot"
                  className="input"
                />
              </div>
              <div>
                <label className="label">Mango Variety</label>
                <select value={variety} onChange={(e) => setVariety(e.target.value)} className="input">
                  {MANGO_VARIETIES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Quality Grade</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as MangoGrade)}
                  className="input"
                >
                  <option value="Export A+">Export A+</option>
                  <option value="Grade A">Grade A</option>
                  <option value="Grade B">Grade B</option>
                  <option value="Processing">Processing</option>
                </select>
              </div>
              <div>
                <label className="label">Origin State</label>
                <select value={state} onChange={(e) => setState(e.target.value)} className="input">
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">District</label>
                <input
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Asking Price (₹/kg) *</label>
                <input
                  type="number"
                  min={10}
                  required
                  value={pricePerKg}
                  onChange={(e) => setPricePerKg(Number(e.target.value))}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Available Quantity (kg) *</label>
                <input
                  type="number"
                  min={10}
                  required
                  value={quantityKg}
                  onChange={(e) => setQuantityKg(Number(e.target.value))}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Min Order (kg)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={minOrderKg}
                  onChange={(e) => setMinOrderKg(Number(e.target.value))}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Product Photo</label>
                <select value={image} onChange={(e) => setImage(e.target.value)} className="input">
                  {IMAGE_CHOICES.map((img) => (
                    <option key={img.value} value={img.value}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Packaging</label>
                <input
                  value={packaging}
                  onChange={(e) => setPackaging(e.target.value)}
                  className="input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Harvest maturity, aroma, pesticide-free practices..."
                  className="input"
                />
              </div>
              <div className="flex flex-wrap gap-5 sm:col-span-2">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={isOrganic}
                    onChange={(e) => setIsOrganic(e.target.checked)}
                    className="h-4 w-4 rounded accent-orchard-700"
                  />
                  Organic certified
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={giTagged}
                    onChange={(e) => setGiTagged(e.target.checked)}
                    className="h-4 w-4 rounded accent-orchard-700"
                  />
                  GI Tagged
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={exportReady}
                    onChange={(e) => setExportReady(e.target.checked)}
                    className="h-4 w-4 rounded accent-orchard-700"
                  />
                  Export-ready
                </label>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-orchard-100 pt-4 sm:col-span-2">
                <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Publish to Marketplace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Orchard Listings Table */}
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-orchard-100 px-5 py-4">
          <h2 className="text-base font-bold text-orchard-900">
            My Orchard Listings (Konkan Crown Orchards)
          </h2>
          <Link href="/marketplace" className="text-xs font-bold text-orchard-700 hover:underline">
            View live catalogue →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-orchard-50/70 text-[11px] font-bold uppercase tracking-wider text-orchard-800">
              <tr>
                <th className="px-5 py-3">Lot</th>
                <th className="px-5 py-3">Price / kg</th>
                <th className="px-5 py-3">Available Stock</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orchard-100">
              {myLots.map((l) => (
                <tr key={l.id} className="hover:bg-orchard-50/40">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <img src={l.images[0]} alt="" className="h-11 w-14 rounded-lg object-cover" />
                      <div>
                        <Link
                          href={`/listings/${l.id}`}
                          className="font-bold text-orchard-900 hover:underline"
                        >
                          {l.title}
                        </Link>
                        <p className="text-xs text-orchard-900/55">
                          {l.variety} · {l.grade}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-extrabold text-orchard-900">
                    {formatINR(l.pricePerKg)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold">
                        {l.availableQuantityKg.toLocaleString("en-IN")} kg
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateListing(l.id, {
                            availableQuantityKg: l.availableQuantityKg + 100,
                            quantityKg: Math.max(l.quantityKg, l.availableQuantityKg + 100),
                            status: "active",
                          })
                        }
                        className="rounded-md bg-orchard-100 px-1.5 py-0.5 text-[10px] font-bold text-orchard-800 hover:bg-orchard-200"
                      >
                        +100 kg
                      </button>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge
                      tone={
                        l.status === "active"
                          ? "green"
                          : l.status === "paused"
                          ? "yellow"
                          : "red"
                      }
                      className="capitalize"
                    >
                      {l.status.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setListingStatus(l.id, l.status === "active" ? "paused" : "active")
                        }
                        className="rounded-lg p-1.5 text-orchard-700 hover:bg-orchard-100"
                        title={l.status === "active" ? "Pause listing" : "Activate listing"}
                      >
                        {l.status === "active" ? (
                          <PauseCircle className="h-4 w-4" />
                        ) : (
                          <PlayCircle className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteListing(l.id)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        title="Delete listing"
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
      </section>

      {/* Incoming Bids + Mandi Reference */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="card p-5 xl:col-span-7">
          <h2 className="text-base font-bold text-orchard-900">Incoming Buyer Bids</h2>
          <div className="mt-4 space-y-3">
            {myBids.length === 0 ? (
              <p className="text-sm text-orchard-900/55">No incoming bids right now.</p>
            ) : (
              myBids.map((bid) => (
                <div
                  key={bid.id}
                  className="rounded-xl border border-orchard-100 bg-orchard-50/40 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-orchard-900">{bid.buyerName}</p>
                      <p className="text-xs text-orchard-900/60">
                        {bid.listingTitle} · {bid.quantityKg} kg offered at{" "}
                        <strong className="text-orchard-900">
                          {formatINR(bid.offeredPricePerKg)}/kg
                        </strong>
                      </p>
                      {bid.note && (
                        <p className="mt-1 text-xs italic text-orchard-900/65">&ldquo;{bid.note}&rdquo;</p>
                      )}
                    </div>
                    <Badge
                      tone={
                        bid.status === "accepted"
                          ? "green"
                          : bid.status === "countered"
                          ? "yellow"
                          : bid.status === "rejected"
                          ? "red"
                          : "blue"
                      }
                      className="capitalize"
                    >
                      {bid.status}
                    </Badge>
                  </div>

                  {bid.status === "pending" && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => respondToBid(bid.id, "accepted")}
                        className="btn-primary px-3 py-1.5 text-xs"
                      >
                        <Check className="h-3.5 w-3.5" /> Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => respondToBid(bid.id, "rejected")}
                        className="btn-danger px-3 py-1.5 text-xs"
                      >
                        Reject
                      </button>
                      <input
                        type="number"
                        placeholder="Counter ₹/kg"
                        value={counterDraft[bid.id] ?? ""}
                        onChange={(e) =>
                          setCounterDraft((d) => ({ ...d, [bid.id]: e.target.value }))
                        }
                        className="input w-32 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const val = Number(counterDraft[bid.id]);
                          if (val > 0) respondToBid(bid.id, "countered", val);
                        }}
                        className="btn-secondary px-3 py-1.5 text-xs"
                      >
                        Send Counter
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        <section className="card p-5 xl:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-orchard-900">Mandi Rises &amp; Drops</h2>
              <p className="text-xs text-orchard-900/55">
                Compare orchard asking rates against sample mandi movement.
              </p>
            </div>
            <Badge tone="yellow">Demo Sample</Badge>
          </div>
          <div className="mt-4">
            <FarmerMandiTrends compact records={marketPrices} unit="kg" />
          </div>
          <Link href="/market-prices" className="btn-secondary mt-4 w-full text-xs">
            Open Full Mandi Board
          </Link>
        </section>
      </div>
    </DashboardShell>
  );
}
