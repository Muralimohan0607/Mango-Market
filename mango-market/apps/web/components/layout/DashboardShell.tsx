"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AudioLines,
  LayoutGrid,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  Store,
  TrendingUp,
  UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";

const WORKSPACES = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid, role: null },
  { href: "/features", label: "6 Smart Tools", icon: Sparkles, role: null },
  { href: "/dashboard/buyer", label: "Buyer", icon: ShoppingBag, role: "buyer" as const },
  { href: "/dashboard/farmer", label: "Farmer", icon: Sprout, role: "farmer" as const },
  { href: "/dashboard/seller", label: "Seller", icon: Store, role: "seller" as const },
  { href: "/dashboard/admin", label: "Admin", icon: ShieldCheck, role: "admin" as const },
];

export function DashboardShell({
  title,
  subtitle,
  roleLabel,
  actions,
  children,
}: {
  title: string;
  subtitle: string;
  roleLabel: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { setRole } = useStore();

  return (
    <div className="container-app py-6 sm:py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sleek Sticky Sidebar */}
        <aside className="lg:w-64 lg:shrink-0">
          <div className="sticky top-24 overflow-hidden rounded-3xl border border-mango-200/80 bg-white/95 shadow-soft">
            <div className="bg-gradient-to-br from-mango-50 to-white px-4 pb-3 pt-4">
              <p className="text-xs font-bold text-orchard-900">Workspaces</p>
              <p className="text-[11px] text-orchard-900/55">Switch role live anytime</p>
            </div>

            <nav className="grid grid-cols-2 gap-1.5 p-3 sm:grid-cols-5 lg:grid-cols-1">
              {WORKSPACES.map((ws) => {
                const Icon = ws.icon;
                const active = pathname === ws.href;
                return (
                  <Link
                    key={ws.href}
                    href={ws.href}
                    onClick={() => {
                      if (ws.role) setRole(ws.role);
                    }}
                    className={cn(
                      "flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition duration-150",
                      active
                        ? "bg-gradient-to-r from-mango-400 via-mango-500 to-saffron-500 text-orchard-950 shadow-sm font-extrabold"
                        : "text-orchard-800 hover:bg-mango-50"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{ws.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="hidden border-t border-mango-100 p-3 space-y-1 lg:block">
              <Link
                href="/market-prices"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-orchard-800 transition hover:bg-mango-50"
              >
                <TrendingUp className="h-4 w-4 text-mango-700" />
                Live Mandi Rates
              </Link>
              <Link
                href="/ai-studio"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-orchard-800 transition hover:bg-mango-50"
              >
                <AudioLines className="h-4 w-4 text-mango-700" />
                AI Voice · 23 Langs
              </Link>
              <Link
                href="/profile"
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-orchard-800 transition hover:bg-mango-50"
              >
                <UserCog className="h-4 w-4 text-orchard-700" />
                Account &amp; Settings
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <div className="min-w-0 flex-1 space-y-6">
          <div className="relative overflow-hidden rounded-3xl bg-mango-sunset px-6 py-6 text-white shadow-card sm:px-8 sm:py-7">
            <div
              aria-hidden="true"
              className="mango-orb pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-mango-400/25 blur-3xl"
            />
            <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-mango-200">
                  {roleLabel} · Shared live demo data
                </p>
                <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  {title}
                </h1>
                <p className="mt-1.5 text-sm text-white/80">{subtitle}</p>
              </div>
              {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
            </div>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
