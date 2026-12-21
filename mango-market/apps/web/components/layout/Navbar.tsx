"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  ChevronDown,
  Heart,
  LayoutDashboard,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Sprout,
  Store,
  TrendingUp,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import type { UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS: { role: UserRole; label: string; href: string }[] = [
  { role: "buyer", label: "Buyer", href: "/dashboard/buyer" },
  { role: "farmer", label: "Farmer", href: "/dashboard/farmer" },
  { role: "seller", label: "Seller / Wholesaler", href: "/dashboard/seller" },
  { role: "admin", label: "Admin", href: "/dashboard/admin" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    setRole,
    cartCount,
    wishlistCount,
    unreadNotifications,
    backendStatus,
    backendMessage,
  } = useStore();
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const navLinks = [
    { href: "/marketplace", label: t.nav.market, icon: Store },
    { href: "/compare", label: t.nav.compare, icon: Store },
    { href: "/ai-studio", label: t.nav.aiStudio, icon: Sprout },
    { href: "/logistics", label: t.nav.logistics, icon: Package },
    { href: "/exports", label: t.nav.exports, icon: TrendingUp },
    { href: "/messages", label: t.nav.messages, icon: Bell },
  ];

  const dashboardHref = `/dashboard/${user.role}`;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/marketplace?q=${encodeURIComponent(q)}` : "/marketplace");
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-orchard-100 bg-white/95 backdrop-blur-md">
      {/* Subtle top announcement bar */}
      <div className="bg-orchard-900 text-white">
        <div className="container-app flex flex-wrap items-center justify-between gap-2 py-1.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-2.5 text-orchard-100">
            <Link
              href="/auth"
              title={backendMessage}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 font-semibold transition hover:bg-white/20"
            >
              <span
                className={cn(
                  "inline-block h-1.5 w-1.5 rounded-full",
                  backendStatus === "live_db"
                    ? "bg-emerald-400"
                    : backendStatus === "api_no_db"
                    ? "bg-mango-400"
                    : backendStatus === "checking"
                    ? "bg-sky-300 animate-pulse"
                    : "bg-red-400"
                )}
              />
              {backendStatus === "live_db"
                ? "Live DB Connected"
                : backendStatus === "api_no_db"
                ? "API Online · DB Pending"
                : backendStatus === "checking"
                ? "Checking API…"
                : "Offline Demo Mode"}
            </Link>
            <span className="hidden md:inline">
              Promo <strong className="text-mango-300">MANGO10</strong> · 10% off demo orders
            </span>
          </div>
          <div className="hidden items-center gap-3 sm:flex">
            <span className="text-orchard-200/80">Switch workspace:</span>
            {ROLE_OPTIONS.map((opt) => (
              <button
                key={opt.role}
                type="button"
                onClick={() => {
                  setRole(opt.role);
                  router.push(opt.href);
                }}
                className={cn(
                  "rounded-md px-2 py-0.5 font-semibold transition",
                  user.role === opt.role
                    ? "bg-mango-400 text-orchard-950"
                    : "text-orchard-100 hover:bg-white/10"
                )}
              >
                {opt.role.charAt(0).toUpperCase() + opt.role.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main navbar row */}
      <div className="container-app flex h-16 items-center justify-between gap-3">
        {/* Brand */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-mango-300 via-mango-400 to-mango-500 text-lg shadow-sm">
            🥭
          </span>
          <div className="leading-tight">
            <span className="block font-display text-lg font-extrabold tracking-tight text-orchard-900">
              Mango<span className="text-orchard-600">Market</span>
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-mango-700 sm:block">
              {t.brandTagline}
            </span>
          </div>
        </Link>

        {/* Desktop search */}
        <form onSubmit={handleSearch} className="hidden max-w-sm flex-1 lg:flex">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-600/70" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full rounded-xl border border-orchard-200 bg-orchard-50/50 py-2 pl-9 pr-4 text-sm text-orchard-900 placeholder:text-orchard-900/45 transition focus:border-orchard-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orchard-500/20"
            />
          </div>
        </form>

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active =
              pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-xl px-3 py-2 text-sm font-medium transition",
                  active
                    ? "bg-orchard-50 font-semibold text-orchard-800"
                    : "text-orchard-900/70 hover:bg-orchard-50/70 hover:text-orchard-900"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right icon actions */}
        <div className="flex items-center gap-1.5">
          <LanguageSelector />
          <Link
            href="/notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl text-orchard-800 transition hover:bg-orchard-50"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadNotifications > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-mango-400 px-1 text-[10px] font-bold text-orchard-950">
                {unreadNotifications > 9 ? "9+" : unreadNotifications}
              </span>
            )}
          </Link>

          <Link
            href="/wishlist"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl text-orchard-800 transition hover:bg-orchard-50"
            aria-label="Wishlist"
          >
            <Heart className="h-[18px] w-[18px]" />
            {wishlistCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-orchard-700 px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            className="relative flex h-9 items-center gap-1.5 rounded-xl bg-orchard-50 px-2.5 text-orchard-800 transition hover:bg-orchard-100"
            aria-label="Shopping cart"
          >
            <ShoppingCart className="h-[18px] w-[18px]" />
            <span className="text-xs font-bold">{cartCount}</span>
          </Link>

          {/* Account / Dashboard dropdown */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setAccountOpen((v) => !v)}
              className="flex h-9 items-center gap-2 rounded-xl border border-orchard-200 bg-white pl-1.5 pr-2.5 text-sm font-semibold text-orchard-900 transition hover:border-orchard-400"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-orchard-700 text-[11px] font-bold text-white">
                {user.avatarInitials}
              </span>
              <span className="hidden max-w-[90px] truncate xl:inline">
                {user.fullName.split(" ")[0]}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-orchard-600" />
            </button>

            {accountOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setAccountOpen(false)}
                />
                <div className="animate-fade-up absolute right-0 top-11 z-50 w-64 rounded-2xl border border-orchard-100 bg-white p-2 shadow-card">
                  <div className="border-b border-orchard-100 px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-orchard-900">{user.fullName}</p>
                    <p className="truncate text-xs text-orchard-900/55">{user.email}</p>
                    <span className="mt-1.5 inline-flex rounded-full bg-mango-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-mango-800">
                      Role: {user.role}
                    </span>
                  </div>
                  <div className="py-1.5">
                    <Link
                      href={dashboardHref}
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-orchard-800 hover:bg-orchard-50"
                    >
                      <LayoutDashboard className="h-4 w-4 text-orchard-600" />
                      My Dashboard
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-orchard-800 hover:bg-orchard-50"
                    >
                      <Package className="h-4 w-4 text-orchard-600" />
                      Order Tracking
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-orchard-800 hover:bg-orchard-50"
                    >
                      <Settings className="h-4 w-4 text-orchard-600" />
                      Profile & Settings
                    </Link>
                    <Link
                      href="/auth"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-orchard-800 hover:bg-orchard-50"
                    >
                      <User className="h-4 w-4 text-orchard-600" />
                      Sign In / Register (API)
                    </Link>
                  </div>
                  <div className="border-t border-orchard-100 pt-1.5">
                    <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-orchard-900/45">
                      Dashboards
                    </p>
                    {ROLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.role}
                        type="button"
                        onClick={() => {
                          setRole(opt.role);
                          setAccountOpen(false);
                          router.push(opt.href);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-xs font-medium transition",
                          user.role === opt.role
                            ? "bg-orchard-50 font-bold text-orchard-800"
                            : "text-orchard-900/70 hover:bg-orchard-50/70"
                        )}
                      >
                        <span>{opt.label}</span>
                        {user.role === opt.role && (
                          <span className="h-1.5 w-1.5 rounded-full bg-orchard-600" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-orchard-200 text-orchard-800 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="animate-fade-up border-t border-orchard-100 bg-white px-4 pb-5 pt-3 md:hidden">
          <form onSubmit={handleSearch} className="mb-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-600/70" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search mangoes, varieties, states..."
                className="input pl-9"
              />
            </div>
          </form>
          <div className="space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-orchard-900 hover:bg-orchard-50"
                >
                  <Icon className="h-4 w-4 text-orchard-600" />
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/profile"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-orchard-900 hover:bg-orchard-50"
            >
              <User className="h-4 w-4 text-orchard-600" />
              Profile & Settings
            </Link>
            <Link
              href="/auth"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-orchard-700 hover:bg-orchard-50"
            >
              <LayoutDashboard className="h-4 w-4 text-orchard-600" />
              Sign In / Register (API)
            </Link>
          </div>
          <div className="mt-4 border-t border-orchard-100 pt-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-orchard-900/50">
              Switch Role Dashboard
            </p>
            <div className="grid grid-cols-2 gap-2">
              {ROLE_OPTIONS.map((opt) => (
                <button
                  key={opt.role}
                  type="button"
                  onClick={() => {
                    setRole(opt.role);
                    setMobileOpen(false);
                    router.push(opt.href);
                  }}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-xs font-semibold transition",
                    user.role === opt.role
                      ? "border-orchard-600 bg-orchard-700 text-white"
                      : "border-orchard-200 bg-orchard-50/50 text-orchard-800"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
