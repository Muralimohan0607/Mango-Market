"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Star,
  Store,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { useQuickCommerce } from "@/lib/quick-commerce";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { MangoAmbientLayer, MangoSwingingCluster } from "@/components/theme/MangoMotion";
import { cn, formatINR } from "@/lib/utils";

const VARIETY_TILES = [
  { id: "all", label: "All Mangoes", image: "/images/hero-orchard.jpg" },
  { id: "Alphonso", label: "Alphonso", image: "/images/alphonso.jpg" },
  { id: "Kesar", label: "Gir Kesar", image: "/images/kesar.jpg" },
  { id: "Banganapalli", label: "Banganapalli", image: "/images/banganapalli.jpg" },
  { id: "Dashehari", label: "Dashehari", image: "/images/dashehari.jpg" },
  { id: "Langra", label: "Langra", image: "/images/langra.jpg" },
  { id: "Totapuri", label: "Totapuri", image: "/images/totapuri.jpg" },
];

type QuickFilter = "all" | "organic" | "gi" | "export" | "value";

export default function HomePage() {
  const { listings, sellers, marketPrices } = useStore();
  const { translateVariety } = useI18n();
  const { location, openLocationModal } = useQuickCommerce();

  const [selectedVariety, setSelectedVariety] = useState("all");
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const activeListings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return listings.filter((l) => {
      if (l.status !== "active") return false;
      if (selectedVariety !== "all" && l.variety !== selectedVariety)
        return false;
      if (quickFilter === "organic" && !l.isOrganic) return false;
      if (quickFilter === "gi" && !l.giTagged) return false;
      if (quickFilter === "export" && !l.exportReady) return false;
      if (quickFilter === "value" && l.pricePerKg > 200) return false;
      if (q) {
        const hay = `${l.title} ${l.variety} ${l.district} ${l.state}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listings, selectedVariety, quickFilter, searchTerm]);

  const topSellers = sellers.filter((s) => s.verified).slice(0, 3);

  return (
    <div className="bg-transparent">
      {/* Section 1: Animated Mango Sunset Hero + Location & Instant Search */}
      <section className="bg-mango-sunset relative overflow-hidden text-white">
        <MangoAmbientLayer variant="hero" />
        <div className="container-app relative z-10 grid items-stretch gap-6 py-7 lg:grid-cols-12 lg:py-10">
          <div className="flex flex-col justify-center lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openLocationModal}
                className="inline-flex w-fit items-center gap-2 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 active:scale-[0.98]"
              >
                <Clock className="h-3.5 w-3.5 text-mango-200" />
                <span className="font-bold text-mango-200">
                  {location.expressEta}
                </span>
                <span className="text-white/50">·</span>
                <MapPin className="h-3.5 w-3.5 text-white/85" />
                <span className="max-w-[180px] truncate sm:max-w-none">
                  {location.city} {location.pincode}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-white/75" />
              </button>
              <MangoSwingingCluster className="hidden sm:inline-flex" />
            </div>

            <h1 className="animate-mango-rise max-w-2xl text-balance font-display text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-[2.85rem]">
              Sun-ripened mangoes delivered fast from Indian orchards.
            </h1>
            <p className="animate-mango-rise mt-3 max-w-xl text-sm leading-relaxed text-amber-50/90 sm:text-[15px]" style={{ animationDelay: "80ms" }}>
              Order carbide-free Alphonso, Gir Kesar, Banganapalli, and more
              with instant basket pricing, cold-hub slots, and transparent
              mandi references.
            </p>

            {/* Instant Search Bar */}
            <div className="animate-mango-rise mt-5 flex max-w-xl gap-2" style={{ animationDelay: "140ms" }}>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mango-700" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Alphonso, Kesar, organic, Ratnagiri..."
                  className="h-11 w-full rounded-xl bg-white pl-10 pr-4 text-sm text-orchard-900 placeholder:text-orchard-900/45 shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-300"
                />
              </div>
              <Link
                href="/marketplace"
                className="btn-mango h-11 shrink-0 px-5 whitespace-nowrap"
              >
                All Lots
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Focal Hero Card */}
          <div className="animate-mango-rise hidden lg:col-span-5 lg:block" style={{ animationDelay: "180ms" }}>
            <div className="group relative h-full min-h-[250px] overflow-hidden rounded-2xl border border-mango-200/35 shadow-card">
              <img
                src="/images/alphonso.jpg"
                alt="Fresh Ratnagiri Alphonso mangoes"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold text-mango-200">
                    GI Tagged · Ratnagiri · Naturally Ripened
                  </p>
                  <p className="mt-0.5 font-display text-xl font-extrabold text-white">
                    Devgad &amp; Ratnagiri Alphonso
                  </p>
                </div>
                <Link
                  href="/listings/lst-alphonso-01"
                  className="shrink-0 rounded-xl bg-gradient-to-r from-mango-300 to-mango-400 px-3.5 py-2 text-xs font-extrabold text-orchard-950 transition hover:brightness-105 active:scale-95 whitespace-nowrap"
                >
                  Shop {formatINR(340)}/kg
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Shop by Variety Horizontal Thumbnail Rail */}
      <section className="container-app pt-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-extrabold text-orchard-900 sm:text-xl">
            Shop by Variety
          </h2>
          <Link
            href="/compare"
            className="text-xs font-bold text-orchard-700 hover:underline whitespace-nowrap"
          >
            Compare prices →
          </Link>
        </div>

        <div className="mt-3.5 flex gap-3 overflow-x-auto pb-2">
          {VARIETY_TILES.map((tile, idx) => {
            const active = selectedVariety === tile.id;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => setSelectedVariety(tile.id)}
                style={{ animationDelay: `${idx * 45}ms` }}
                className="animate-mango-rise group flex w-20 shrink-0 flex-col items-center gap-1.5 text-center transition hover:-translate-y-0.5 active:scale-95 sm:w-24"
              >
                <div
                  className={cn(
                    "aspect-square w-full overflow-hidden rounded-2xl border-2 bg-white p-0.5 transition duration-200",
                    active
                      ? "border-mango-500 shadow-mango ring-2 ring-mango-200"
                      : "border-transparent group-hover:border-mango-300"
                  )}
                >
                  <img
                    src={tile.image}
                    alt={tile.label}
                    referrerPolicy="no-referrer"
                    className="h-full w-full rounded-[13px] object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <span
                  className={cn(
                    "w-full truncate text-[11px] font-semibold transition",
                    active ? "font-extrabold text-mango-800" : "text-orchard-900/75"
                  )}
                >
                  {tile.id === "all" ? tile.label : translateVariety(tile.id)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Access Banner to the Dedicated 6-Feature Smart Hub Dashboard */}
      <section className="container-app pt-4">
        <Link
          href="/features"
          className="group flex flex-col items-start justify-between gap-3 rounded-2xl border border-mango-200/90 bg-gradient-to-r from-mango-50 via-white to-orchard-50 px-5 py-4 transition hover:border-mango-400 hover:shadow-soft sm:flex-row sm:items-center"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-mango-800">
              All 6 Smart Features in One Dashboard
            </p>
            <p className="mt-0.5 text-sm font-bold text-orchard-950">
              Leaf Scanner · Spray Calendar · Profit Calculator · Box Plans · Price Alerts · Bulk Quotes
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-orchard-700 px-4 py-2 text-xs font-extrabold text-white transition group-hover:bg-orchard-800 whitespace-nowrap">
            Open Smart Hub
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </section>

      {/* Section 3: High-Density Quick-Order Product Grid */}
      <section className="container-app py-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-extrabold text-orchard-900 sm:text-xl">
              {selectedVariety === "all"
                ? "Fresh Harvests Ready to Dispatch"
                : `${translateVariety(selectedVariety)} Lots`}
            </h2>
            <p className="text-xs text-orchard-900/55">
              {activeListings.length} lot(s) · Tap ADD to build your basket
              instantly
            </p>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {(
              [
                ["all", "All"],
                ["organic", "Organic"],
                ["gi", "GI Tagged"],
                ["export", "Export A+"],
                ["value", "Under ₹200"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setQuickFilter(id)}
                className={cn(
                  "shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition active:scale-95 whitespace-nowrap",
                  quickFilter === id
                    ? "border-mango-500 bg-gradient-to-r from-mango-400 to-saffron-500 font-bold text-orchard-950 shadow-sm"
                    : "border-mango-200 bg-white text-orchard-900 hover:bg-mango-50"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {activeListings.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-orchard-100 bg-white p-10 text-center">
            <p className="text-sm font-bold text-orchard-900">
              No mango lots match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedVariety("all");
                setQuickFilter("all");
                setSearchTerm("");
              }}
              className="btn-secondary mt-3 text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {activeListings.map((listing) => (
              <ProductCard key={listing.id} listing={listing} compact />
            ))}
          </div>
        )}
      </section>

      {/* Section 4: Mandi Benchmark + Verified Orchards & Role Shortcuts */}
      <section className="container-app pb-10">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Demo Mandi Prices Table */}
          <div className="overflow-hidden rounded-2xl border border-orchard-100 bg-white lg:col-span-6">
            <div className="flex items-center justify-between border-b border-orchard-100 px-5 py-3.5">
              <div>
                <h2 className="font-display text-base font-extrabold text-orchard-900">
                  Mandi Price Board
                </h2>
                <p className="text-[11px] text-orchard-900/55">
                  Demo sample observations · Kept separate from asking prices
                </p>
              </div>
              <Link
                href="/market-prices"
                className="text-xs font-bold text-orchard-700 hover:underline whitespace-nowrap"
              >
                Full board →
              </Link>
            </div>
            <div className="divide-y divide-orchard-50">
              {marketPrices.slice(0, 5).map((mp) => {
                const diff = Math.round(
                  (mp.modalPricePerQuintal - mp.previousModalPerQuintal) / 100
                );
                const up = diff >= 0;
                return (
                  <div
                    key={mp.id}
                    className="flex items-center justify-between gap-3 px-5 py-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-orchard-900">
                        {mp.variety}
                      </p>
                      <p className="truncate text-[11px] text-orchard-900/55">
                        {mp.market} · {mp.state}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-right tabular-nums">
                      <span className="font-display text-sm font-extrabold text-orchard-900">
                        {formatINR(Math.round(mp.modalPricePerQuintal / 100))}/kg
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-0.5 text-[11px] font-bold",
                          up ? "text-orchard-700" : "text-red-600"
                        )}
                      >
                        {up ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {up ? `+₹${diff}` : `-₹${Math.abs(diff)}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Verified Growers + Workspace Quick Links */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-orchard-100 bg-white p-5 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-extrabold text-orchard-900">
                  Verified Orchards & Hubs
                </h2>
                <Link
                  href="/sellers"
                  className="text-xs font-bold text-orchard-700 hover:underline whitespace-nowrap"
                >
                  All growers →
                </Link>
              </div>
              <div className="mt-3 divide-y divide-orchard-50">
                {topSellers.map((seller) => (
                  <Link
                    key={seller.id}
                    href={`/sellers/${seller.id}`}
                    className="flex items-center gap-3 py-2.5 transition hover:bg-orchard-50/50"
                  >
                    <img
                      src={seller.image}
                      alt={seller.farmOrBusiness}
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-orchard-900">
                        {seller.farmOrBusiness}
                      </p>
                      <p className="truncate text-[11px] text-orchard-900/55">
                        {seller.regionLabel} · {seller.specialties.join(", ")}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-orchard-900 tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-mango-400 text-mango-400" />
                      {seller.rating}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-orchard-100 pt-4 sm:grid-cols-4">
              {[
                { label: "Buyer", href: "/dashboard/buyer", icon: ShoppingBag },
                { label: "Farmer", href: "/dashboard/farmer", icon: Sprout },
                { label: "Seller", href: "/dashboard/seller", icon: Store },
                { label: "Admin", href: "/dashboard/admin", icon: ShieldCheck },
              ].map((ws) => {
                const Icon = ws.icon;
                return (
                  <Link
                    key={ws.label}
                    href={ws.href}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-orchard-100 bg-orchard-50/60 py-2.5 text-xs font-bold text-orchard-900 transition hover:border-orchard-300 hover:bg-orchard-100"
                  >
                    <Icon className="h-3.5 w-3.5 text-orchard-700" />
                    {ws.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
