"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, Clock, MapPin, Search, ShieldAlert, Star } from "lucide-react";
import { useStore } from "@/lib/store";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

export default function SellersPage() {
  const { sellers, listings } = useStore();
  const [q, setQ] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "farmer" | "wholesaler" | "exporter">("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return sellers.filter((s) => {
      if (typeFilter !== "all" && s.type !== typeFilter) return false;
      if (verifiedOnly && !s.verified) return false;
      if (query) {
        const hay = `${s.name} ${s.farmOrBusiness} ${s.regionLabel} ${s.specialties.join(" ")}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [sellers, q, typeFilter, verifiedOnly]);

  return (
    <div className="container-app py-8 sm:py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-orchard-200/70 pb-6 md:flex-row md:items-end">
        <div>
          <span className="inline-flex rounded-full bg-orchard-100 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-orchard-800">
            Grower & Partner Network
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-orchard-900 sm:text-4xl">
            Farmers, Wholesalers & Exporters
          </h1>
          <p className="mt-1.5 text-sm text-orchard-900/65">
            Inspect orchard profiles, certifications, specialties, and ratings before placing bulk orders.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-600/70" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search orchard, state, variety..."
            className="input pl-9"
          />
        </div>
      </div>

      {/* Filter pills */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["all", "farmer", "wholesaler", "exporter"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={cn(
                "rounded-xl border px-3.5 py-2 text-xs font-semibold capitalize transition",
                typeFilter === t
                  ? "border-orchard-700 bg-orchard-700 text-white"
                  : "border-orchard-200 bg-white text-orchard-800 hover:bg-orchard-50"
              )}
            >
              {t === "all" ? "All Participants" : `${t}s`}
            </button>
          ))}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-orchard-900">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="h-4 w-4 rounded border-orchard-300 text-orchard-700 focus:ring-orchard-500"
          />
          Verified KYC only
        </label>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((seller) => {
          const sellerLots = listings.filter(
            (l) => l.sellerId === seller.id && l.status === "active"
          );
          return (
            <Link
              key={seller.id}
              href={`/sellers/${seller.id}`}
              className="group card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-orchard-300 hover:shadow-card"
            >
              <div className="relative h-48 overflow-hidden bg-orchard-100">
                <img
                  src={seller.image}
                  alt={seller.farmOrBusiness}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <Badge tone="green" className="bg-white/95 capitalize">
                    {seller.type}
                  </Badge>
                  {seller.verified ? (
                    <Badge tone="green" className="bg-orchard-700 text-white border-orchard-700">
                      <CheckCircle2 className="h-3 w-3" /> Verified
                    </Badge>
                  ) : (
                    <Badge tone="yellow" className="bg-white/95">
                      <ShieldAlert className="h-3 w-3" /> Pending KYC
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-lg font-extrabold text-orchard-900 group-hover:text-orchard-700">
                  {seller.farmOrBusiness}
                </h2>
                <p className="mt-0.5 text-xs font-medium text-orchard-900/60">
                  {seller.name} · Since {seller.sinceYear}
                </p>
                <p className="mt-2 flex items-center gap-1 text-xs text-orchard-700">
                  <MapPin className="h-3.5 w-3.5" />
                  {seller.regionLabel}
                </p>
                <p className="mt-3 line-clamp-2 text-sm text-orchard-900/70">{seller.bio}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {seller.specialties.map((sp) => (
                    <Badge key={sp} tone="yellow">
                      {sp}
                    </Badge>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-orchard-100 pt-4 text-xs mt-5">
                  <span className="flex items-center gap-1 font-bold text-orchard-900">
                    <Star className="h-3.5 w-3.5 fill-mango-400 text-mango-400" />
                    {seller.rating} ({seller.reviewCount})
                  </span>
                  <span className="flex items-center gap-1 text-orchard-900/60">
                    <Clock className="h-3.5 w-3.5" />
                    {seller.responseTime}
                  </span>
                  <span className="font-bold text-orchard-700">{sellerLots.length} lots</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
