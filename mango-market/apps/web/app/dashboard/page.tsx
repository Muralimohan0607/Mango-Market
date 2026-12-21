"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, ShoppingBag, Sprout, Store } from "lucide-react";
import { useStore } from "@/lib/store";

const CARDS = [
  {
    role: "buyer" as const,
    href: "/dashboard/buyer",
    title: "Buyer Dashboard",
    desc: "Monitor spend, track active orders, manage bulk bids, and watch price alerts.",
    icon: ShoppingBag,
  },
  {
    role: "farmer" as const,
    href: "/dashboard/farmer",
    title: "Farmer Orchard Console",
    desc: "Publish new mango harvest lots, adjust stock, and respond to direct buyer bids.",
    icon: Sprout,
  },
  {
    role: "seller" as const,
    href: "/dashboard/seller",
    title: "Seller & Wholesaler Hub",
    desc: "Fulfill incoming orders step-by-step, counter bulk quotes, and review sales trends.",
    icon: Store,
  },
  {
    role: "admin" as const,
    href: "/dashboard/admin",
    title: "Admin Governance Panel",
    desc: "Approve seller KYC, moderate listings, resolve disputes, and review audit logs.",
    icon: ShieldCheck,
  },
];

export default function DashboardHubPage() {
  const { setRole } = useStore();
  return (
    <div className="container-app py-12">
      <div className="max-w-2xl">
        <span className="inline-flex rounded-full bg-mango-100 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-mango-800">
          Multi-Role Platform
        </span>
        <h1 className="mt-2 text-3xl font-extrabold text-orchard-900">Choose a Workspace</h1>
        <p className="mt-2 text-sm text-orchard-900/65">
          All four workspaces share live demo state — actions taken in one dashboard reflect
          immediately across the marketplace.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {CARDS.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.role}
              href={c.href}
              onClick={() => setRole(c.role)}
              className="group card flex flex-col p-6 transition hover:-translate-y-0.5 hover:border-orchard-300 hover:shadow-card"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orchard-100 text-orchard-700">
                <Icon className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-orchard-900">{c.title}</h2>
              <p className="mt-2 flex-1 text-sm text-orchard-900/65">{c.desc}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-orchard-700 group-hover:gap-2.5 transition-all">
                Open workspace <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
