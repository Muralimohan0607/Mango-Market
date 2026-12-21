"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  MapPin,
  Scale,
  ShoppingCart,
  Star,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { INDIAN_STATES } from "@/lib/demo-data";
import { Badge } from "@/components/ui/Badge";
import { cn, formatINR } from "@/lib/utils";

export default function ComparePage() {
  const { listings, sellers, marketPrices, addToCart } = useStore();
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    listings.filter((l) => l.status === "active").slice(0, 3).map((l) => l.id)
  );
  const [stateFilter, setStateFilter] = useState("all");

  const activeListings = useMemo(
    () =>
      listings.filter(
        (l) => l.status === "active" && (stateFilter === "all" || l.state === stateFilter)
      ),
    [listings, stateFilter]
  );

  const selected = listings.filter((l) => selectedIds.includes(l.id));
  const lowestPrice = selected.length ? Math.min(...selected.map((s) => s.pricePerKg)) : 0;

  function toggleLot(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  }

  function findMandiRef(variety: string) {
    const row = marketPrices.find((m) => m.variety === variety);
    return row ? Math.round(row.modalPricePerQuintal / 100) : null;
  }

  return (
    <div className="container-app py-8 sm:py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-orchard-200/70 pb-6 md:flex-row md:items-end">
        <div>
          <Badge tone="yellow" className="mb-2">
            <Scale className="h-3 w-3" /> Smart Marketplace Comparison
          </Badge>
          <h1 className="text-3xl font-extrabold text-orchard-900 sm:text-4xl">
            Price & Location Comparison
          </h1>
          <p className="mt-1.5 text-sm text-orchard-900/65">
            Compare up to 4 mango lots side-by-side across price, mandi benchmark, Brix sweetness,
            origin state, and availability.
          </p>
        </div>

        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          className="input w-auto min-w-[200px]"
        >
          <option value="all">Location: All States</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Selector pills */}
      <div className="mt-6 card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-orchard-900">
            Select Lots to Compare ({selected.length}/4)
          </h2>
          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Clear selection
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {activeListings.map((l) => {
            const active = selectedIds.includes(l.id);
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => toggleLot(l.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition",
                  active
                    ? "border-orchard-700 bg-orchard-700 text-white"
                    : "border-orchard-200 bg-white text-orchard-800 hover:bg-orchard-50"
                )}
              >
                <span>{l.variety}</span>
                <span className="opacity-70">· {l.district}</span>
                <span className="font-extrabold">{formatINR(l.pricePerKg)}</span>
                {active && <X className="h-3 w-3" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Matrix */}
      {selected.length === 0 ? (
        <div className="mt-8 card p-10 text-center text-sm text-orchard-900/60">
          Pick at least one lot above to compare prices, specs, and mandi benchmarks side-by-side.
        </div>
      ) : (
        <div className="mt-7 card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-orchard-100 bg-orchard-50/70">
                <tr>
                  <th className="w-48 px-5 py-4 text-xs font-bold uppercase tracking-wider text-orchard-800">
                    Attribute
                  </th>
                  {selected.map((l) => (
                    <th key={l.id} className="px-5 py-4 align-top">
                      <img
                        src={l.images[0]}
                        alt={l.title}
                        className="mb-2.5 h-28 w-full rounded-xl object-cover"
                      />
                      <Link
                        href={`/listings/${l.id}`}
                        className="block font-display text-sm font-bold text-orchard-900 hover:text-orchard-700 hover:underline"
                      >
                        {l.title}
                      </Link>
                      <p className="mt-0.5 text-xs font-normal text-orchard-900/55">{l.variety}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-orchard-100">
                <tr>
                  <td className="px-5 py-3.5 text-xs font-bold text-orchard-800">Asking Price / kg</td>
                  {selected.map((l) => (
                    <td key={l.id} className="px-5 py-3.5">
                      <span className="font-display text-xl font-extrabold text-orchard-900">
                        {formatINR(l.pricePerKg)}
                      </span>
                      {l.pricePerKg === lowestPrice && selected.length > 1 && (
                        <Badge tone="green" className="ml-2">
                          Best Price
                        </Badge>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 text-xs font-bold text-orchard-800">
                    Demo Mandi Modal
                  </td>
                  {selected.map((l) => {
                    const mandi = findMandiRef(l.variety);
                    return (
                      <td key={l.id} className="px-5 py-3.5 text-xs">
                        {mandi ? (
                          <div>
                            <p className="font-bold text-orchard-900">₹{mandi}/kg (demo)</p>
                            <p className="text-orchard-900/55">
                              {l.pricePerKg >= mandi
                                ? `+₹${l.pricePerKg - mandi} vs sample modal`
                                : `-₹${mandi - l.pricePerKg} vs sample modal`}
                            </p>
                          </div>
                        ) : (
                          <span className="text-orchard-900/45">No sample ref</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 text-xs font-bold text-orchard-800">Origin Location</td>
                  {selected.map((l) => (
                    <td key={l.id} className="px-5 py-3.5 text-xs font-medium text-orchard-800">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-orchard-600" />
                        {l.district}, {l.state}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 text-xs font-bold text-orchard-800">Grade & Brix</td>
                  {selected.map((l) => (
                    <td key={l.id} className="px-5 py-3.5 text-xs">
                      <Badge tone={l.grade === "Export A+" ? "yellow" : "green"}>{l.grade}</Badge>
                      <p className="mt-1 font-semibold text-orchard-900">
                        {l.inspection.brixLevel} · {l.inspection.ripeness}
                      </p>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 text-xs font-bold text-orchard-800">Availability</td>
                  {selected.map((l) => (
                    <td key={l.id} className="px-5 py-3.5 text-xs">
                      <p className="font-bold text-orchard-700">
                        {l.availableQuantityKg.toLocaleString("en-IN")} kg available
                      </p>
                      <p className="text-orchard-900/55">Min order: {l.minOrderKg} kg</p>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 text-xs font-bold text-orchard-800">Certifications</td>
                  {selected.map((l) => (
                    <td key={l.id} className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {l.giTagged && <Badge tone="yellow">GI Tag</Badge>}
                        {l.isOrganic && <Badge tone="green">Organic</Badge>}
                        {l.exportReady && <Badge tone="blue">Export Ready</Badge>}
                        {!l.giTagged && !l.isOrganic && !l.exportReady && (
                          <span className="text-xs text-orchard-900/45">Standard</span>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-5 py-3.5 text-xs font-bold text-orchard-800">Seller & Rating</td>
                  {selected.map((l) => {
                    const s = sellers.find((x) => x.id === l.sellerId);
                    return (
                      <td key={l.id} className="px-5 py-3.5 text-xs">
                        <p className="flex items-center gap-1 font-bold text-orchard-900">
                          {s?.farmOrBusiness}
                          {s?.verified && <CheckCircle2 className="h-3.5 w-3.5 text-orchard-600" />}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-orchard-900/65">
                          <Star className="h-3.5 w-3.5 fill-mango-400 text-mango-400" />
                          {l.rating.toFixed(1)} ({l.reviewCount} reviews)
                        </p>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="px-5 py-4" />
                  {selected.map((l) => (
                    <td key={l.id} className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => addToCart(l.id, l.minOrderKg)}
                        className="btn-primary w-full py-2 text-xs"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        Add {l.minOrderKg} kg
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
