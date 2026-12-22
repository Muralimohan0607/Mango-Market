"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Store,
  TrendingUp,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { formatINR } from "@/lib/utils";

function FloatingMangoDecor({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id="dashMangoGrad" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="52%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>
      </defs>
      <path d="M33 16C40 7 50 7 53 11C49 18 41 19 33 16Z" fill="#22c55e" />
      <path
        d="M32 18C32 13 34 10 37 8"
        stroke="#fef08a"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M32 17C20 17 12 26 13 38.5C13.8 49.5 22.8 56.5 32.5 56.5C43 56.5 51 48 50.6 36.2C50.2 24.8 43 17 32 17Z"
        fill="url(#dashMangoGrad)"
      />
      <ellipse
        cx="23.5"
        cy="30"
        rx="4"
        ry="7.5"
        transform="rotate(-22 23.5 30)"
        fill="rgba(255,255,255,0.35)"
      />
    </svg>
  );
}

export default function DashboardHubPage() {
  const { user, listings, orders, bids, disputes, marketPrices, setRole } = useStore();

  const activeOrders = orders.filter(
    (o) => !["delivered", "cancelled"].includes(o.status)
  ).length;
  const openBids = bids.filter(
    (b) => b.status === "pending" || b.status === "countered"
  ).length;
  const activeLots = listings.filter((l) => l.status === "active").length;
  const openDisputes = disputes.filter((d) => d.status !== "resolved").length;

  const mandiMovers = useMemo(() => {
    return marketPrices
      .map((mp) => {
        const prev = mp.previousModalPerQuintal || mp.modalPricePerQuintal;
        const pct = prev
          ? Math.round(((mp.modalPricePerQuintal - prev) / prev) * 1000) / 10
          : 0;
        return {
          ...mp,
          kgPrice: Math.round(mp.modalPricePerQuintal / 100),
          pct,
        };
      })
      .sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct))
      .slice(0, 4);
  }, [marketPrices]);

  const risingCount = mandiMovers.filter((m) => m.pct > 0).length;

  const workspaces = [
    {
      role: "buyer" as const,
      href: "/dashboard/buyer",
      title: "Buyer Dashboard",
      desc: "Track purchases, negotiate bulk quotes, and watch target mango rates across India.",
      stat: `${activeOrders} active orders`,
      icon: ShoppingBag,
      accent: "from-mango-400 to-saffron-500 text-orchard-950",
    },
    {
      role: "farmer" as const,
      href: "/dashboard/farmer",
      title: "Farmer Orchard Console",
      desc: "Publish fresh harvest lots, check mandi rises & drops, and respond to direct buyer bids.",
      stat: `${activeLots} active lots`,
      icon: Sprout,
      accent: "from-orchard-600 to-orchard-800 text-white",
    },
    {
      role: "seller" as const,
      href: "/dashboard/seller",
      title: "Seller & Wholesaler Hub",
      desc: "Fulfill orders step-by-step, counter bulk quotes, and review sales trends.",
      stat: `${openBids} open bids`,
      icon: Store,
      accent: "from-amber-500 to-orange-600 text-white",
    },
    {
      role: "admin" as const,
      href: "/dashboard/admin",
      title: "Admin Governance Panel",
      desc: "Review seller KYC, moderate listings, resolve disputes, and audit activity logs.",
      stat: `${openDisputes} open disputes`,
      icon: ShieldCheck,
      accent: "from-emerald-700 to-teal-900 text-white",
    },
  ];

  const featuredLots = listings.filter((l) => l.status === "active").slice(0, 3);

  return (
    <div className="container-app space-y-8 py-8 sm:py-10">
      {/* Attractive Welcome Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-mango-sunset px-6 py-8 text-white shadow-card sm:px-10 sm:py-10">
        <div
          aria-hidden="true"
          className="mango-orb pointer-events-none absolute -left-16 -bottom-20 h-64 w-64 rounded-full bg-mango-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="mango-orb pointer-events-none absolute -right-12 -top-12 h-60 w-60 rounded-full bg-saffron-400/30 blur-3xl"
        />
        <FloatingMangoDecor className="mango-float-item pointer-events-none absolute right-6 top-6 hidden h-24 w-24 opacity-90 sm:block lg:right-14 lg:top-8 lg:h-32 lg:w-32" />
        <FloatingMangoDecor className="mango-sway pointer-events-none absolute bottom-4 right-32 hidden h-14 w-14 opacity-70 lg:block" />

        <div className="relative max-w-2xl">
          <p className="text-xs font-medium text-mango-200">
            Mango Market Hub · Tap anywhere for a mango splash
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Welcome back, {user.fullName.split(" ")[0] || "Grower"}
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-white/80">
            Manage orchard harvests, buyer orders, sample mandi trends, and 23-language AI voice
            assistance from one vibrant workspace.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/features" className="btn-mango px-5 py-2.5 text-sm">
              <TrendingUp className="h-4 w-4" /> Open 6 Smart Tools
            </Link>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-5 py-2.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              <ShoppingBag className="h-4 w-4" /> Explore Fresh Lots
            </Link>
            <Link
              href="/ai-studio"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-5 py-2.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              <AudioLines className="h-4 w-4" /> AI Voice · 23 Langs
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4 border-t border-white/15 pt-5 sm:grid-cols-4">
            <div>
              <p className="text-xs text-white/65">Active Lots</p>
              <p className="mt-0.5 font-display text-2xl font-extrabold tabular-nums">
                {activeLots}
              </p>
            </div>
            <div>
              <p className="text-xs text-white/65">Active Orders</p>
              <p className="mt-0.5 font-display text-2xl font-extrabold tabular-nums">
                {activeOrders}
              </p>
            </div>
            <div>
              <p className="text-xs text-white/65">Open Bids</p>
              <p className="mt-0.5 font-display text-2xl font-extrabold tabular-nums">
                {openBids}
              </p>
            </div>
            <div>
              <p className="text-xs text-white/65">Mandis Rising</p>
              <p className="mt-0.5 font-display text-2xl font-extrabold text-mango-300 tabular-nums">
                {risingCount}/{mandiMovers.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Role Workspace Grid */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-extrabold text-orchard-950 sm:text-2xl">
              Choose Your Workspace
            </h2>
            <p className="mt-1 text-sm text-orchard-900/60">
              All four workspaces share live state — changes update across every role instantly.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {workspaces.map((ws) => {
            const Icon = ws.icon;
            return (
              <Link
                key={ws.role}
                href={ws.href}
                onClick={() => setRole(ws.role)}
                className="group relative overflow-hidden rounded-3xl border border-mango-200/80 bg-white p-6 shadow-soft transition duration-200 hover:-translate-y-1 hover:border-mango-400 hover:shadow-mango"
              >
                <div className="flex items-start justify-between gap-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br shadow-sm ${ws.accent}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-xs font-semibold text-orchard-900/55 tabular-nums">
                    {ws.stat}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-extrabold text-orchard-950">
                  {ws.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-orchard-900/65">{ws.desc}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-mango-700 transition-all group-hover:gap-2.5">
                  Open workspace <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Live Mandi Movers + Quick Season Picks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-3xl border border-mango-200/80 bg-white p-6 shadow-soft lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-orchard-950">
                Mandi Rises &amp; Drops
              </h2>
              <p className="text-xs text-orchard-900/55">Sample market movement (₹/kg)</p>
            </div>
            <Link
              href="/market-prices"
              className="inline-flex items-center gap-1 text-xs font-bold text-mango-700 hover:underline"
            >
              <TrendingUp className="h-3.5 w-3.5" /> Full board
            </Link>
          </div>

          <div className="mt-4 divide-y divide-mango-100">
            {mandiMovers.map((m) => {
              const up = m.pct > 0;
              const down = m.pct < 0;
              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-orchard-950">{m.variety}</p>
                    <p className="truncate text-xs text-orchard-900/55">
                      {m.market} · {m.state}
                    </p>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <p className="font-extrabold text-orchard-950">₹{m.kgPrice}/kg</p>
                    <p
                      className={`inline-flex items-center gap-0.5 text-xs font-bold ${
                        up ? "text-emerald-700" : down ? "text-red-600" : "text-orchard-900/50"
                      }`}
                    >
                      {up ? (
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      ) : down ? (
                        <ArrowDownRight className="h-3.5 w-3.5" />
                      ) : null}
                      {up ? "+" : ""}
                      {m.pct}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl border border-mango-200/80 bg-white p-6 shadow-soft lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-orchard-950">
                Fresh Harvest Highlights
              </h2>
              <p className="text-xs text-orchard-900/55">
                Handpicked lots ready for direct dispatch
              </p>
            </div>
            <Link
              href="/orders"
              className="inline-flex items-center gap-1 text-xs font-bold text-orchard-700 hover:underline"
            >
              <Package className="h-3.5 w-3.5" /> My Orders
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {featuredLots.map((lot) => (
              <Link
                key={lot.id}
                href={`/listings/${lot.id}`}
                className="group overflow-hidden rounded-2xl border border-mango-100 bg-mango-50/35 transition hover:-translate-y-0.5 hover:border-mango-400 hover:bg-white hover:shadow-soft"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={lot.images[0]}
                    alt={lot.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <p className="truncate text-xs font-bold text-orchard-950">{lot.variety}</p>
                  <p className="truncate text-[11px] text-orchard-900/55">
                    {lot.district} · {lot.grade}
                  </p>
                  <p className="mt-1.5 font-display text-sm font-extrabold text-mango-700 tabular-nums">
                    {formatINR(lot.pricePerKg)}/kg
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
