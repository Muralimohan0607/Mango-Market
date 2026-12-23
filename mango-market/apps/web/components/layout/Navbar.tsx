"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  ChevronDown,
  Clock,
  Heart,
  LayoutDashboard,
  MapPin,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Smartphone,
  Sprout,
  Store,
  TrendingUp,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { useQuickCommerce } from "@/lib/quick-commerce";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { PWAInstallButton } from "@/components/ui/PWAInstallButton";
import type { UserRole } from "@/lib/types";
import { cn, formatINR } from "@/lib/utils";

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
    cart,
    treatmentCart,
    treatmentLiquids,
    listings,
    wishlistCount,
    unreadNotifications,
  } = useStore();
  const { t, locale } = useI18n();
  const { location, openLocationModal, openCartDrawer } = useQuickCommerce();

  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const mandiLabel =
    locale === "kn"
      ? "ಮಂಡಿ ದರಗಳು"
      : locale === "hi"
      ? "मंडी भाव"
      : locale === "te"
      ? "మండి ధరలు"
      : locale === "ta"
      ? "மண்டி விலைகள்"
      : locale === "mr"
      ? "मंडी दर"
      : "Mandi Rates";

  const mobileAppLabel =
    locale === "kn"
      ? "ಮೊಬೈಲ್ ಆ್ಯಪ್"
      : locale === "hi"
      ? "मोबाइल ऐप"
      : locale === "te"
      ? "మొబైల్ యాప్"
      : locale === "ta"
      ? "மொபைல் ஆப்"
      : locale === "mr"
      ? "मोबाईल अ‍ॅप"
      : "Mobile App";

  const cropCareLabel =
    locale === "kn"
      ? "ರೋಗ & ಔಷಧಿ"
      : locale === "hi"
      ? "रोग व दवा"
      : locale === "te"
      ? "రోగాలు & మందులు"
      : locale === "ta"
      ? "நோய் & மருந்து"
      : locale === "mr"
      ? "रोग व औषधे"
      : "Crop Care";

  const navLinks = [
    { href: "/marketplace", label: t.nav.market, keywords: "market shop catalogue mango", icon: Store },
    { href: "/crop-care", label: cropCareLabel, keywords: "disease treatment liquid spray fungicide neem medicine crop care scanner calendar", icon: Sprout },
    { href: "/market-prices", label: mandiLabel, keywords: "mandi price rates market humidity alert", icon: TrendingUp },
    { href: "/features", label: "Smart Hub", keywords: "6 features dashboard tools scanner calendar profit ripeness subscription wholesale", icon: LayoutDashboard },
    { href: "/ai-studio", label: t.nav.aiStudio, keywords: "ai studio grade scan voice", icon: Sprout },
  ];

  const drawerLinks = [
    ...navLinks,
    { href: "/varieties", label: "Varieties Guide", keywords: "varieties guide indian hybrid exotic alphonso bangalora aruna neelkiran pdf", icon: Sprout },
    { href: "/tools", label: "Profit & Box Plans", keywords: "calculator profit ripeness storage subscription weekly box tools", icon: TrendingUp },
    { href: "/wholesale", label: "Wholesale & Samples", keywords: "wholesale bulk quote sample box b2b freight restaurant", icon: Package },
    { href: "/mobile", label: mobileAppLabel, keywords: "mobile app pwa install phone", icon: Smartphone },
    { href: "/compare", label: t.nav.compare, keywords: "compare price lot", icon: TrendingUp },
    { href: "/orders", label: t.nav.orders, keywords: "order tracking delivery shipment", icon: Package },
    { href: "/logistics", label: t.nav.logistics, keywords: "logistics cold storage transport", icon: Package },
    { href: "/exports", label: t.nav.exports, keywords: "export certificate international", icon: TrendingUp },
    { href: "/messages", label: t.nav.messages, keywords: "message chat inbox", icon: Bell },
    { href: "/profile", label: t.nav.profile, keywords: "profile settings account language", icon: Settings },
    { href: "/auth", label: t.nav.signIn, keywords: "sign in login register account", icon: LayoutDashboard },
  ];

  const drawerQuery = query.trim().toLowerCase();
  const isLanguageSearch =
    drawerQuery.length > 0 &&
    ["lang", "language", "bhasha", "locale", "translate", "ಭಾಷೆ", "भाषा", "kannada", "hindi", "english"].some(
      (kw) => kw.includes(drawerQuery) || drawerQuery.includes(kw)
    );
  const filteredDrawerLinks = drawerQuery
    ? drawerLinks.filter(
        (link) =>
          link.label.toLowerCase().includes(drawerQuery) ||
          link.keywords.includes(drawerQuery)
      )
    : drawerLinks;

  const dashboardHref = `/dashboard/${user.role}`;

  const totalCartItems = cart.length + treatmentCart.length;
  const cartSubtotal =
    cart.reduce((sum, item) => {
      const l = listings.find((x) => x.id === item.listingId);
      return sum + (l ? l.pricePerKg * item.quantityKg : 0);
    }, 0) +
    treatmentCart.reduce((sum, item) => {
      const p = treatmentLiquids.find((x) => x.id === item.productId);
      return sum + (p ? p.pricePerUnit * item.quantity : 0);
    }, 0);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      router.push("/marketplace");
      setMobileOpen(false);
      return;
    }
    // Keep drawer open when searching settings like "language" so user can tap LanguageSelector
    if (isLanguageSearch && mobileOpen) {
      return;
    }
    router.push(`/marketplace?q=${encodeURIComponent(q)}`);
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-mango-200/80 bg-[#fffaf0]/92 backdrop-blur-md">
      <div className="container-app flex h-16 items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Brand + Blinkit/Zepto Location Trigger */}
        <div className="flex min-w-0 shrink-0 items-center gap-4">
          <Link
            href="/"
            className="font-display text-lg font-extrabold tracking-tight text-orchard-900 transition hover:opacity-85 whitespace-nowrap shrink-0"
          >
            Mango<span className="text-mango-600">Market</span>
          </Link>

          <button
            type="button"
            onClick={openLocationModal}
            className="hidden items-center gap-1.5 border-l border-orchard-100 pl-4 text-left transition hover:opacity-80 sm:flex"
          >
            <div className="leading-tight">
              <span className="flex items-center gap-1 text-[11px] font-extrabold text-orchard-900 whitespace-nowrap">
                <Clock className="h-3 w-3 text-orchard-700" />
                {location.expressEta}
              </span>
              <span className="flex max-w-[140px] items-center gap-0.5 truncate text-[11px] text-orchard-900/60">
                <MapPin className="h-3 w-3 shrink-0" />
                {location.city} {location.pincode}
                <ChevronDown className="h-3 w-3 shrink-0" />
              </span>
            </div>
          </button>
        </div>

        {/* Search (Desktop/Tablet) */}
        <form onSubmit={handleSearch} className="hidden max-w-sm flex-1 xl:flex">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-700/70" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search "Alphonso", "Gir Kesar", "Organic"...'
              className="h-10 w-full rounded-xl border border-orchard-200/80 bg-[#f6f8f6] pl-9 pr-4 text-sm text-orchard-900 placeholder:text-orchard-900/45 transition focus:border-orchard-600 focus:bg-white focus:outline-none"
            />
          </div>
        </form>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav className="hidden items-center gap-5 md:flex">
          {navLinks.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition whitespace-nowrap shrink-0",
                  active
                    ? "font-bold text-mango-800 underline decoration-mango-500 decoration-2 underline-offset-4"
                    : "text-orchard-900/75 hover:text-mango-700"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Quick Cart + Account Menu */}
        <div className="flex shrink-0 items-center gap-2">
          <PWAInstallButton className="hidden lg:inline-flex" />

          {/* Account dropdown */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setAccountOpen((v) => !v)}
              aria-label="Account and workspace menu"
              className="flex h-10 items-center gap-1.5 rounded-xl border border-orchard-100 bg-white px-2.5 text-sm font-semibold text-orchard-900 transition hover:border-orchard-300"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-orchard-800 text-[11px] font-bold text-white">
                {user.avatarInitials}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-orchard-700" />
            </button>

            {accountOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setAccountOpen(false)}
                />
                <div className="animate-fade-up absolute right-0 top-12 z-50 w-64 rounded-2xl border border-orchard-100 bg-white p-2 shadow-card">
                  <div className="border-b border-orchard-100 px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-orchard-900">
                      {user.fullName}
                    </p>
                    <p className="truncate text-xs text-orchard-900/55">
                      {user.email} · {user.role}
                    </p>
                  </div>
                  <div className="py-1.5">
                    <Link
                      href={dashboardHref}
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-orchard-800 hover:bg-orchard-50"
                    >
                      <LayoutDashboard className="h-4 w-4 text-orchard-700" />
                      My Dashboard
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-orchard-800 hover:bg-orchard-50"
                    >
                      <Package className="h-4 w-4 text-orchard-700" />
                      Order Tracking
                    </Link>
                    <Link
                      href="/wishlist"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-orchard-800 hover:bg-orchard-50"
                    >
                      <span className="flex items-center gap-2.5">
                        <Heart className="h-4 w-4 text-orchard-700" />
                        Saved Wishlist
                      </span>
                      <span className="text-xs font-bold text-orchard-700 tabular-nums">
                        {wishlistCount}
                      </span>
                    </Link>
                    <Link
                      href="/notifications"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-orchard-800 hover:bg-orchard-50"
                    >
                      <span className="flex items-center gap-2.5">
                        <Bell className="h-4 w-4 text-orchard-700" />
                        Notifications
                      </span>
                      <span className="text-xs font-bold text-orchard-700 tabular-nums">
                        {unreadNotifications}
                      </span>
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-orchard-800 hover:bg-orchard-50"
                    >
                      <Settings className="h-4 w-4 text-orchard-700" />
                      Profile & Settings
                    </Link>
                    <Link
                      href="/auth"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-orchard-800 hover:bg-orchard-50"
                    >
                      <User className="h-4 w-4 text-orchard-700" />
                      Sign In / Register
                    </Link>
                  </div>
                  <div className="border-t border-orchard-100 px-2 pb-1 pt-2">
                    <LanguageSelector />
                  </div>
                  <div className="border-t border-orchard-100 pt-1.5">
                    <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-orchard-900/45">
                      Switch Role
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
                          <span className="text-[10px] font-bold text-orchard-700">
                            Active
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Signature Zepto / Blinkit Cart Button */}
          <button
            type="button"
            onClick={openCartDrawer}
            aria-label="Open cart drawer"
            className="flex h-10 shrink-0 items-center gap-2 rounded-xl bg-orchard-700 px-3.5 text-xs font-extrabold text-white transition hover:bg-orchard-800 active:scale-95 whitespace-nowrap"
          >
            <ShoppingCart className="h-4 w-4" />
            {totalCartItems > 0 ? (
              <span className="tabular-nums">
                {totalCartItems} {totalCartItems === 1 ? "item" : "items"} ·{" "}
                {formatINR(cartSubtotal)}
              </span>
            ) : (
              <span>My Cart</span>
            )}
          </button>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-orchard-200 text-orchard-800 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="animate-fade-up max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-mango-200 bg-white px-4 pb-24 pt-3 md:hidden">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              openLocationModal();
            }}
            className="mb-3 flex w-full items-center justify-between rounded-xl border border-mango-200 bg-mango-50/60 px-3.5 py-2.5 text-left text-xs"
          >
            <span className="flex items-center gap-2 font-bold text-orchard-900">
              <MapPin className="h-4 w-4 text-mango-700" />
              {location.city} {location.pincode} · {location.expressEta}
            </span>
            <span className="font-bold text-mango-800">Change</span>
          </button>

          {/* Direct Language Switcher on Mobile */}
          <div className="mb-3">
            <LanguageSelector fullWidth />
          </div>

          <form onSubmit={handleSearch} className="mb-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mango-700/70" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="input pl-9"
              />
            </div>
            {drawerQuery && !isLanguageSearch && (
              <button
                type="submit"
                className="mt-2 flex w-full items-center justify-between rounded-xl bg-orchard-50 px-3 py-2 text-xs font-semibold text-orchard-800 hover:bg-orchard-100"
              >
                <span>Search mangoes for &ldquo;{query.trim()}&rdquo;</span>
                <span>→</span>
              </button>
            )}
          </form>

          {isLanguageSearch && (
            <div className="mb-3 rounded-xl border border-mango-300 bg-mango-50 px-3 py-2 text-[11px] font-semibold text-mango-900">
              Tap the language button above to switch between English and 22 Indian languages.
            </div>
          )}

          <div className="space-y-1">
            {filteredDrawerLinks.length === 0 && !isLanguageSearch ? (
              <p className="px-3 py-2 text-xs text-orchard-900/55">
                No matching menu options. Press Enter to search mangoes for &ldquo;{query.trim()}&rdquo;.
              </p>
            ) : (
              filteredDrawerLinks.map((link) => {
                const Icon = link.icon;
                const active =
                  pathname === link.href ||
                  (link.href !== "/" && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                      active
                        ? "bg-mango-50 text-mango-900"
                        : "text-orchard-900 hover:bg-orchard-50"
                    )}
                  >
                    <Icon className="h-4 w-4 text-orchard-700" />
                    {link.label}
                  </Link>
                );
              })
            )}
          </div>

          <div className="mt-4 border-t border-mango-100 pt-3">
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
                      ? "border-orchard-700 bg-orchard-700 text-white"
                      : "border-mango-200 bg-mango-50/40 text-orchard-800"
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
