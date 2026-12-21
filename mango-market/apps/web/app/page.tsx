"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Leaf,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  Star,
  Store,
  TrendingDown,
  TrendingUp,
  Truck,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { Badge } from "@/components/ui/Badge";
import { formatINR } from "@/lib/utils";

const VARIETY_SHOWCASE = [
  { name: "Alphonso", region: "Ratnagiri & Devgad", image: "/images/alphonso.jpg" },
  { name: "Kesar", region: "Talala Gir, Gujarat", image: "/images/kesar.jpg" },
  { name: "Banganapalli", region: "Andhra Pradesh", image: "/images/banganapalli.jpg" },
  { name: "Dashehari", region: "Malihabad, UP", image: "/images/dashehari.jpg" },
  { name: "Langra", region: "Varanasi Belt", image: "/images/langra.jpg" },
  { name: "Totapuri", region: "Kolar & Srinivaspur", image: "/images/totapuri.jpg" },
];

const ROLES = [
  {
    title: "Farmers & Growers",
    desc: "List fresh harvests, track orchard stock, receive verified bulk bids, and compare against mandi observations.",
    href: "/dashboard/farmer",
    icon: Sprout,
    cta: "Farmer Dashboard",
  },
  {
    title: "Buyers & Retailers",
    desc: "Discover GI-tagged and organic lots, save favorites, negotiate custom quotes, and track every crate.",
    href: "/dashboard/buyer",
    icon: ShoppingBag,
    cta: "Buyer Dashboard",
  },
  {
    title: "Wholesalers & Exporters",
    desc: "Manage multi-lot inventory, confirm bulk purchase orders, schedule pre-cooled dispatch, and counter bids.",
    href: "/dashboard/seller",
    icon: Store,
    cta: "Seller Dashboard",
  },
  {
    title: "Platform Governance",
    desc: "Approve KYC verifications, moderate listings, resolve order disputes, and inspect the audit log.",
    href: "/dashboard/admin",
    icon: ShieldCheck,
    cta: "Admin Dashboard",
  },
];

const PILLARS = [
  {
    num: "01",
    title: "Carbide-Free Quality Grading",
    desc: "Every listing displays Brix sweetness, defect rate, ripeness stage, and inspection details before you buy.",
  },
  {
    num: "02",
    title: "Transparent Price Separation",
    desc: "Government-format mandi benchmarks stay strictly separate from farmer asking prices and buyer offers.",
  },
  {
    num: "03",
    title: "Multi-Seller Cart & Checkout",
    desc: "Shop across regions in one checkout. Orders split automatically per orchard with reserved stock.",
  },
  {
    num: "04",
    title: "Cold-Chain Ready Tracking",
    desc: "Follow milestone events from harvest confirmation and packing to dispatch and delivery proof.",
  },
];

export default function HomePage() {
  const { listings, sellers, marketPrices } = useStore();
  const { t, translateVariety } = useI18n();
  const activeListings = listings.filter((l) => l.status === "active").slice(0, 6);
  const topSellers = sellers.filter((s) => s.verified).slice(0, 3);

  return (
    <div className="overflow-x-clip">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orchard-950 via-orchard-900 to-orchard-800 text-white">
        <div className="absolute inset-0">
          <img
            src="/images/hero-orchard.jpg"
            alt="Sunlit Indian mango orchard"
            className="h-full w-full object-cover opacity-30 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-orchard-950/95 via-orchard-900/80 to-orchard-900/40" />
        </div>

        <div className="container-app relative grid items-center gap-10 py-14 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-mango-400/40 bg-mango-400/15 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-mango-300">
              <Sparkles className="h-3.5 w-3.5" />
              {t.hero.eyebrow}
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
              {t.hero.titleLine1}{" "}
              <span className="bg-gradient-to-r from-mango-200 via-mango-300 to-mango-400 bg-clip-text text-transparent">
                {t.hero.titleHighlight}
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-orchard-100/85 sm:text-lg">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link href="/marketplace" className="btn-mango px-6 py-3 text-sm">
                {t.hero.exploreCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/farmer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <Sprout className="h-4 w-4 text-mango-300" />
                {t.hero.sellCta}
              </Link>
            </div>

            <div className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-6">
              <div>
                <p className="font-display text-2xl font-extrabold text-mango-300 sm:text-3xl">
                  {listings.filter((l) => l.status === "active").length}+
                </p>
                <p className="text-xs text-orchard-200/80">Active Demo Lots</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                  {sellers.filter((s) => s.verified).length}
                </p>
                <p className="text-xs text-orchard-200/80">Verified Growers</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">8</p>
                <p className="text-xs text-orchard-200/80">Mango Varieties</p>
              </div>
            </div>
          </div>

          {/* Right visual card */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur-md">
              <img
                src="/images/alphonso.jpg"
                alt="Fresh Ratnagiri Alphonso mangoes"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-white p-4 text-orchard-900">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-mango-100 px-2 py-0.5 text-[10px] font-bold uppercase text-mango-800">
                    <Award className="h-3 w-3" /> GI Tagged · Export A+
                  </span>
                  <h2 className="mt-1 font-display text-base font-bold">
                    Ratnagiri Alphonso
                  </h2>
                  <p className="text-xs text-orchard-900/60">Konkan Crown Orchards · Demo Lot</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-xl font-extrabold text-orchard-800">
                    {formatINR(340)}
                    <span className="text-xs font-normal text-orchard-900/55">/kg</span>
                  </p>
                  <Link
                    href="/listings/lst-alphonso-01"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-orchard-700 hover:underline"
                  >
                    View lot <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Mandi Price Ticker Strip */}
      <section className="border-b border-mango-200 bg-mango-50/90">
        <div className="container-app flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex shrink-0 items-center gap-2">
            <span className="rounded-md bg-mango-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-orchard-950">
              Demo Mandi Ref
            </span>
            <span className="text-xs font-semibold text-orchard-900/75">
              Sample modal rates (not live feeds):
            </span>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-1 lg:pb-0">
            {marketPrices.slice(0, 4).map((mp) => {
              const delta = mp.modalPricePerQuintal - mp.previousModalPerQuintal;
              const up = delta >= 0;
              return (
                <Link
                  key={mp.id}
                  href="/market-prices"
                  className="flex shrink-0 items-center gap-2 rounded-lg border border-mango-200/80 bg-white px-3 py-1.5 text-xs transition hover:border-orchard-400"
                >
                  <span className="font-bold text-orchard-900">{mp.variety}</span>
                  <span className="text-orchard-900/55">{mp.state}</span>
                  <span className="font-extrabold text-orchard-800">
                    ₹{Math.round(mp.modalPricePerQuintal / 100)}/kg
                  </span>
                  <span
                    className={`inline-flex items-center font-bold ${
                      up ? "text-orchard-600" : "text-red-600"
                    }`}
                  >
                    {up ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Shop by Variety */}
      <section className="container-app py-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orchard-600">
              Iconic Indian Cultivars
            </p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-orchard-900">
              {t.hero.exploreVarieties}
            </h2>
          </div>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-orchard-700 hover:text-orchard-900"
          >
            View all varieties <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {VARIETY_SHOWCASE.map((v) => (
            <Link
              key={v.name}
              href={`/marketplace?variety=${encodeURIComponent(v.name)}`}
              className="group overflow-hidden rounded-2xl border border-orchard-100 bg-white p-2.5 shadow-soft transition hover:-translate-y-0.5 hover:border-mango-300 hover:shadow-card"
            >
              <div className="aspect-square overflow-hidden rounded-xl bg-orchard-50">
                <img
                  src={v.image}
                  alt={v.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
              </div>
              <h3 className="mt-3 text-center text-sm font-bold text-orchard-900">{translateVariety(v.name)}</h3>
              <p className="truncate text-center text-[11px] text-orchard-900/55">{v.region}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Marketplace Lots */}
      <section className="border-y border-orchard-100 bg-orchard-50/50 py-16">
        <div className="container-app">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-orchard-600">
                Fresh Arrivals · Demo Catalogue
              </p>
              <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-orchard-900">
                {t.hero.featuredTitle}
              </h2>
            </div>
            <Link href="/marketplace" className="btn-secondary">
              Browse Full Catalogue
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activeListings.map((listing) => (
              <ProductCard key={listing.id} listing={listing} />
            ))}
          </div>
        </div>
      </section>

      {/* Verified Farmers & Sellers */}
      <section className="container-app py-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orchard-600">
              Direct From Source
            </p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-orchard-900">
              Meet Verified Orchards & Exporters
            </h2>
          </div>
          <Link
            href="/sellers"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-orchard-700 hover:text-orchard-900"
          >
            All growers & sellers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {topSellers.map((seller) => (
            <Link
              key={seller.id}
              href={`/sellers/${seller.id}`}
              className="group card overflow-hidden transition hover:-translate-y-0.5 hover:border-orchard-300 hover:shadow-card"
            >
              <div className="relative h-48 overflow-hidden bg-orchard-100">
                <img
                  src={seller.image}
                  alt={seller.farmOrBusiness}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <Badge
                  tone="green"
                  className="absolute left-3 top-3 bg-white/95 text-orchard-800 border-orchard-200"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-orchard-600" />
                  Verified {seller.type}
                </Badge>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-bold text-orchard-900 group-hover:text-orchard-700">
                  {seller.farmOrBusiness}
                </h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-orchard-900/60">
                  <MapPin className="h-3.5 w-3.5 text-orchard-600" />
                  {seller.regionLabel}
                </p>
                <p className="mt-3 line-clamp-2 text-sm text-orchard-900/70">{seller.bio}</p>
                <div className="mt-4 flex items-center justify-between border-t border-orchard-100 pt-3 text-xs">
                  <span className="flex items-center gap-1 font-bold text-orchard-900">
                    <Star className="h-3.5 w-3.5 fill-mango-400 text-mango-400" />
                    {seller.rating} ({seller.reviewCount})
                  </span>
                  <span className="font-semibold text-orchard-700">
                    {seller.completedOrders}+ orders
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Role Workspaces */}
      <section className="bg-orchard-900 py-16 text-white">
        <div className="container-app">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-mango-300">
              One Connected Supply Chain
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Dedicated dashboards for every participant
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-orchard-100/80 sm:text-base">
              Try every role live in this interactive demo — publish a lot as a farmer, bid or buy
              as a buyer, fulfill orders as a seller, or moderate KYC and disputes as an admin.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ROLES.map((r) => {
              const Icon = r.icon;
              return (
                <Link
                  key={r.title}
                  href={r.href}
                  className="group flex flex-col rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-mango-400/50 hover:bg-white/10"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mango-400/20 text-mango-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{r.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-orchard-100/75">
                    {r.desc}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-mango-300 group-hover:gap-2.5 transition-all">
                    {r.cta} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="container-app py-16">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-orchard-600">
            Why Mango Market
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-orchard-900">
            Built for trust across every harvest
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p) => (
            <div key={p.num} className="card p-6">
              <span className="font-display text-2xl font-extrabold text-mango-500">{p.num}</span>
              <h3 className="mt-3 text-base font-bold text-orchard-900">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-orchard-900/65">{p.desc}</p>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 overflow-hidden rounded-3xl bg-gradient-to-r from-mango-300 via-mango-400 to-amber-400 p-8 shadow-mango sm:p-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-orchard-950/10 px-3 py-1 text-xs font-bold text-orchard-950">
                <Leaf className="h-3.5 w-3.5" />
                Ready for Direct Trade
              </div>
              <h2 className="mt-3 text-2xl font-extrabold text-orchard-950 sm:text-3xl">
                Ready to source your next mango consignment?
              </h2>
              <p className="mt-2 text-sm font-medium text-orchard-950/75">
                Filter by variety, grade, organic status, or state — or request custom bulk quotes
                directly from verified orchards.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/marketplace" className="btn-primary px-6 py-3">
                Shop Catalogue
              </Link>
              <Link
                href="/market-prices"
                className="inline-flex items-center gap-2 rounded-xl border border-orchard-900/20 bg-white/90 px-6 py-3 text-sm font-bold text-orchard-900 transition hover:bg-white"
              >
                <Truck className="h-4 w-4" />
                View Mandi Board
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
