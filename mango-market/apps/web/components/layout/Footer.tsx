"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, MapPin, Phone, Send, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";

export function Footer() {
  const { pushToast } = useStore();
  const [email, setEmail] = useState("");

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      pushToast({ title: "Enter a valid email address", variant: "warning" });
      return;
    }
    pushToast({
      title: "Subscribed to harvest alerts!",
      description: `Demo confirmation sent to ${email.trim()}.`,
      variant: "success",
    });
    setEmail("");
  }

  return (
    <footer className="mt-16 border-t-2 border-mango-500/60 bg-gradient-to-br from-orchard-950 via-[#1a341f] to-[#4a2b07] text-orchard-100">
      <div className="container-app py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="space-y-4">
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <span className="mango-sway flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-mango-300 via-mango-400 to-saffron-500 text-lg shadow-mango">
                🥭
              </span>
              <span className="font-display text-xl font-extrabold text-white">
                Mango<span className="text-mango-300">Market</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-orchard-200/80">
              India&apos;s digital mango trade network connecting verified orchards, wholesalers,
              retailers, exporters, and discerning buyers with transparent pricing and cold-chain
              workflows.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-orchard-700 bg-orchard-900 px-3 py-1 text-[11px] font-medium text-mango-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Interactive Demo · Sample Data Labelled
            </div>
          </div>

          {/* Marketplace links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-mango-300">
              Marketplace
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-orchard-200/85">
              <li>
                <Link href="/marketplace" className="transition hover:text-white">
                  Browse Mango Catalogue
                </Link>
              </li>
              <li>
                <Link href="/crop-care" className="transition hover:text-white">
                  Diseases &amp; Treatment Liquids
                </Link>
              </li>
              <li>
                <Link href="/features" className="transition hover:text-white">
                  Smart Features Hub (All 6 Tools)
                </Link>
              </li>
              <li>
                <Link href="/tools" className="transition hover:text-white">
                  Profit Calculator &amp; Box Plans
                </Link>
              </li>
              <li>
                <Link href="/wholesale" className="transition hover:text-white">
                  Wholesale Quotes &amp; Sample Boxes
                </Link>
              </li>
              <li>
                <Link href="/mobile" className="transition hover:text-white">
                  Mobile App & Install (PWA)
                </Link>
              </li>
              <li>
                <Link href="/compare" className="transition hover:text-white">
                  Price & Lot Comparison
                </Link>
              </li>
              <li>
                <Link href="/ai-studio" className="transition hover:text-white">
                  AI Mango Studio
                </Link>
              </li>
              <li>
                <Link href="/logistics" className="transition hover:text-white">
                  Logistics & Cold Storage
                </Link>
              </li>
              <li>
                <Link href="/exports" className="transition hover:text-white">
                  Export Documentation
                </Link>
              </li>
              <li>
                <Link href="/messages" className="transition hover:text-white">
                  Buyer–Seller Messages
                </Link>
              </li>
              <li>
                <Link href="/market-prices" className="transition hover:text-white">
                  Mandi Price Board (Demo)
                </Link>
              </li>
              <li>
                <Link href="/sellers" className="transition hover:text-white">
                  Verified Farmers & Sellers
                </Link>
              </li>
            </ul>
          </div>

          {/* Workspaces */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-mango-300">
              Dashboards
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-orchard-200/85">
              <li>
                <Link href="/dashboard/buyer" className="transition hover:text-white">
                  Buyer Dashboard
                </Link>
              </li>
              <li>
                <Link href="/dashboard/farmer" className="transition hover:text-white">
                  Farmer Orchard Console
                </Link>
              </li>
              <li>
                <Link href="/dashboard/seller" className="transition hover:text-white">
                  Seller & Wholesaler Hub
                </Link>
              </li>
              <li>
                <Link href="/dashboard/admin" className="transition hover:text-white">
                  Admin Moderation Panel
                </Link>
              </li>
              <li>
                <Link href="/profile" className="transition hover:text-white">
                  Profile & Preferences
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter & Contact */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-mango-300">
              Seasonal Harvest Alerts
            </h3>
            <p className="mt-3 text-sm text-orchard-200/80">
              Receive updates when Ratnagiri Alphonso, Gir Kesar, and Malihabad lots go live.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-xl border border-orchard-700 bg-orchard-900 px-3 py-2 text-sm text-white placeholder:text-orchard-300/50 focus:border-mango-400 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-mango-400 px-3.5 py-2 font-bold text-orchard-950 transition hover:bg-mango-300"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <div className="mt-5 space-y-1.5 text-xs text-orchard-300/80">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-mango-400" />
                Bengaluru · Ratnagiri · Junagadh · Vijayawada
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-mango-400" />
                trade@mangomarket.example
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-mango-400" />
                +91 80 0000 0000 (Demo desk)
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-orchard-800 pt-6 text-xs text-orchard-300/75 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Mango Market. Built with Next.js, TypeScript & Tailwind CSS.</p>
          <p>
            Note: Mandi observations, payment checkout, and shipment GPS events are clearly labelled
            demo simulations until live backend providers are configured.
          </p>
        </div>
      </div>
    </footer>
  );
}
