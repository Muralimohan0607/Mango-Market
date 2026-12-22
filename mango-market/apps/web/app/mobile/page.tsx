"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Globe,
  Heart,
  Home,
  Leaf,
  Lock,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Plus,
  Search,
  Send,
  ShoppingBag,
  Smartphone,
  Store,
  Terminal,
  User,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useAdvancedStore } from "@/lib/advanced-store";
import { useI18n } from "@/lib/i18n";
import { useQuickCommerce } from "@/lib/quick-commerce";
import type { UserRole } from "@/lib/types";
import { PWAInstallButton } from "@/components/ui/PWAInstallButton";
import { MangoAmbientLayer } from "@/components/theme/MangoMotion";
import { cn, formatDate, formatINR, ORDER_STATUS_META } from "@/lib/utils";

type MobileTab = "home" | "market" | "orders" | "messages" | "profile";

const ROLES: UserRole[] = ["buyer", "farmer", "seller", "admin"];

const VARIETY_CHIPS = [
  { id: "all", label: "All", img: "/images/hero-orchard.jpg" },
  { id: "Alphonso", label: "Alphonso", img: "/images/alphonso.jpg" },
  { id: "Kesar", label: "Kesar", img: "/images/kesar.jpg" },
  { id: "Banganapalli", label: "Banganapalli", img: "/images/banganapalli.jpg" },
  { id: "Dashehari", label: "Dashehari", img: "/images/dashehari.jpg" },
  { id: "Langra", label: "Langra", img: "/images/langra.jpg" },
  { id: "Totapuri", label: "Totapuri", img: "/images/totapuri.jpg" },
];

const CLI_SNIPPET = `cd mango-market/apps/mobile
npm install
npx expo start`;

const EAS_SNIPPET = `# Android APK (internal testing)
npm run eas:android:apk

# Android AAB (Google Play)
npm run eas:android:aab

# iOS Build (App Store / TestFlight)
npm run eas:ios`;

export default function MobileAppPage() {
  const {
    listings,
    orders,
    cart,
    wishlist,
    toggleWishlist,
    addToCart,
    updateCartQty,
    user,
    setRole,
    unreadNotifications,
    pushToast,
  } = useStore();
  const { conversations, sendChatMessage } = useAdvancedStore();
  const { locale, locales, setLocale, translateVariety } = useI18n();
  const { location, openLocationModal, openCartDrawer } = useQuickCommerce();

  const [tab, setTab] = useState<MobileTab>("home");
  const [query, setQuery] = useState("");
  const [varietyFilter, setVarietyFilter] = useState("all");
  const [activeConvId, setActiveConvId] = useState(conversations[0]?.id ?? "");
  const [msgDraft, setMsgDraft] = useState("");
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeOrders = orders.filter(
    (o) => !["delivered", "cancelled"].includes(o.status)
  );
  const cartKg = cart.reduce((s, c) => s + c.quantityKg, 0);
  const cartTotal = cart.reduce((sum, item) => {
    const l = listings.find((x) => x.id === item.listingId);
    return sum + (l ? l.pricePerKg * item.quantityKg : 0);
  }, 0);

  const filteredListings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((l) => {
      if (l.status !== "active") return false;
      if (varietyFilter !== "all" && l.variety !== varietyFilter) return false;
      if (q) {
        const hay = `${l.title} ${l.variety} ${l.district} ${l.state}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listings, query, varietyFilter]);

  const activeConv =
    conversations.find((c) => c.id === activeConvId) ?? conversations[0];

  function handleSendMsg(e: React.FormEvent) {
    e.preventDefault();
    if (!activeConv || !msgDraft.trim()) return;
    sendChatMessage(activeConv.id, msgDraft.trim());
    setMsgDraft("");
  }

  function copySnippet(key: string, text: string) {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedKey(key);
      pushToast({ title: "Command copied to clipboard", variant: "success" });
      setTimeout(() => setCopiedKey(null), 1800);
    });
  }

  function renderQuickCard(item: (typeof listings)[number]) {
    const inCart = cart.find((c) => c.listingId === item.id)?.quantityKg ?? 0;
    const stepKg = item.minOrderKg <= 5 ? item.minOrderKg : 5;
    const saved = wishlist.includes(item.id);
    const discountPct =
      item.originalPricePerKg && item.originalPricePerKg > item.pricePerKg
        ? Math.round(
            ((item.originalPricePerKg - item.pricePerKg) /
              item.originalPricePerKg) *
              100
          )
        : 0;

    return (
      <div
        key={item.id}
        className="flex flex-col overflow-hidden rounded-2xl border border-orchard-100 bg-white"
      >
        <div className="relative aspect-square bg-orchard-50">
          <Link href={`/listings/${item.id}`} className="block h-full w-full">
            <img
              src={item.images[0]}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </Link>
          {discountPct > 0 && (
            <span className="absolute left-1.5 top-1.5 rounded bg-orchard-800 px-1.5 py-0.5 text-[9px] font-bold text-white tabular-nums">
              {discountPct}% OFF
            </span>
          )}
          <button
            type="button"
            onClick={() => toggleWishlist(item.id)}
            aria-label="Toggle wishlist"
            className={cn(
              "absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-orchard-900/60",
              saved && "text-red-500"
            )}
          >
            <Heart className={cn("h-3.5 w-3.5", saved && "fill-current")} />
          </button>
        </div>

        <div className="flex flex-1 flex-col p-2.5">
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-orchard-700">
            <Clock className="h-2.5 w-2.5" />
            {location.expressEta}
          </span>
          <Link
            href={`/listings/${item.id}`}
            className="mt-1 line-clamp-2 min-h-[2rem] text-[11px] font-bold leading-tight text-orchard-900"
          >
            {item.title}
          </Link>
          <span className="mt-0.5 text-[10px] text-orchard-900/50">
            Min {item.minOrderKg} kg · {item.district}
          </span>

          <div className="mt-auto flex items-center justify-between gap-1 pt-2">
            <div className="leading-tight tabular-nums">
              <p className="font-display text-xs font-extrabold text-orchard-900">
                {formatINR(item.pricePerKg)}
                <span className="text-[9px] font-medium text-orchard-900/50">
                  /kg
                </span>
              </p>
              {item.originalPricePerKg &&
                item.originalPricePerKg > item.pricePerKg && (
                  <p className="text-[9px] text-orchard-900/40 line-through">
                    {formatINR(item.originalPricePerKg)}
                  </p>
                )}
            </div>

            {inCart === 0 ? (
              <button
                type="button"
                onClick={() => addToCart(item.id, item.minOrderKg)}
                className="rounded-lg border border-orchard-600 bg-orchard-50 px-2.5 py-1 text-[10px] font-extrabold text-orchard-800 transition hover:bg-orchard-700 hover:text-white active:scale-95"
              >
                ADD
              </button>
            ) : (
              <div className="inline-flex items-center overflow-hidden rounded-lg bg-orchard-700 text-white">
                <button
                  type="button"
                  onClick={() =>
                    updateCartQty(
                      item.id,
                      inCart <= item.minOrderKg
                        ? 0
                        : Math.max(item.minOrderKg, inCart - stepKg)
                    )
                  }
                  aria-label="Decrease kg"
                  className="flex h-6 w-6 items-center justify-center"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="min-w-[24px] text-center text-[10px] font-bold tabular-nums">
                  {inCart}
                </span>
                <button
                  type="button"
                  onClick={() => updateCartQty(item.id, inCart + stepKg)}
                  aria-label="Increase kg"
                  className="flex h-6 w-6 items-center justify-center"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-app py-0 sm:py-8">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Interactive Quick-Commerce Mobile Frame */}
        <div className="lg:col-span-5 lg:flex lg:justify-center">
          <div className="relative flex min-h-[calc(100vh-4rem)] w-full flex-col overflow-hidden bg-[#fffaf0] sm:min-h-0 sm:h-[750px] sm:max-w-[400px] sm:rounded-[2.6rem] sm:border-[10px] sm:border-orchard-950 sm:shadow-2xl">
            {/* Phone Notch */}
            <div className="hidden items-center justify-between bg-[#102b1c] px-6 pb-1 pt-2.5 text-[10px] font-bold text-white/85 sm:flex">
              <span>9:41</span>
              <div className="h-4 w-20 rounded-full bg-orchard-950" />
              <span>5G</span>
            </div>

            {/* Zepto / Blinkit Style Top Header */}
            <div className="bg-mango-sunset relative overflow-hidden px-3.5 pb-3 pt-2.5 text-white">
              <MangoAmbientLayer variant="subtle" />
              <div className="relative z-10 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={openLocationModal}
                  className="min-w-0 text-left"
                >
                  <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-mango-300">
                    <Clock className="h-3 w-3" />
                    Dispatch in {location.expressEta}
                  </p>
                  <p className="flex items-center gap-1 truncate text-xs font-extrabold">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">
                      {location.city} · {location.pincode}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-80" />
                  </p>
                </button>
                <Link
                  href="/notifications"
                  className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadNotifications > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-mango-400" />
                  )}
                </Link>
              </div>

              {(tab === "home" || tab === "market") && (
                <div className="relative z-10 mt-2.5">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mango-700" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder='Search "Alphonso", "Gir Kesar", "Organic"...'
                    className="h-9 w-full rounded-xl bg-white pl-9 pr-3 text-xs text-orchard-900 placeholder:text-orchard-900/45 focus:outline-none focus:ring-2 focus:ring-mango-300"
                  />
                </div>
              )}
            </div>

            {/* Scrollable Body */}
            <div
              className={cn(
                "flex-1 overflow-y-auto p-3",
                cart.length > 0 ? "pb-20" : "pb-5"
              )}
            >
              {(tab === "home" || tab === "market") && (
                <div className="space-y-3.5">
                  {/* Compact Campaign Banner (Home only) */}
                  {tab === "home" && (
                    <div className="relative overflow-hidden rounded-2xl bg-orchard-900 p-4 text-white">
                      <img
                        src="/images/hero-orchard.jpg"
                        alt="Mango orchard"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 h-full w-full object-cover opacity-30"
                      />
                      <div className="relative">
                        <p className="text-[10px] font-bold text-mango-300">
                          Code MANGO10 · 10% off demo orders
                        </p>
                        <h2 className="mt-1 font-display text-lg font-extrabold leading-tight">
                          Fresh Orchard Drops Today
                        </h2>
                        <p className="mt-0.5 text-[11px] text-orchard-100/90">
                          Carbide-free, graded & ready for dispatch.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Variety Thumbnail Strip */}
                  <div className="flex gap-2.5 overflow-x-auto pb-1">
                    {VARIETY_CHIPS.map((c) => {
                      const active = varietyFilter === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setVarietyFilter(c.id)}
                          className="flex w-14 shrink-0 flex-col items-center gap-1"
                        >
                          <div
                            className={cn(
                              "h-14 w-14 overflow-hidden rounded-xl border-2 bg-white p-0.5",
                              active
                                ? "border-orchard-700"
                                : "border-transparent"
                            )}
                          >
                            <img
                              src={c.img}
                              alt={c.label}
                              referrerPolicy="no-referrer"
                              className="h-full w-full rounded-[9px] object-cover"
                            />
                          </div>
                          <span
                            className={cn(
                              "w-full truncate text-center text-[10px] font-semibold",
                              active
                                ? "font-extrabold text-orchard-800"
                                : "text-orchard-900/65"
                            )}
                          >
                            {c.id === "all" ? c.label : translateVariety(c.id)}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Quick Grid Header */}
                  <div className="flex items-center justify-between px-0.5">
                    <h3 className="font-display text-sm font-extrabold text-orchard-900">
                      {varietyFilter === "all"
                        ? "Order Fresh Mangoes"
                        : translateVariety(varietyFilter)}
                    </h3>
                    <span className="text-[11px] font-semibold text-orchard-900/50 tabular-nums">
                      {filteredListings.length} lots
                    </span>
                  </div>

                  {/* 2-Column Zepto/Blinkit Product Grid */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {filteredListings.map((item) => renderQuickCard(item))}
                  </div>
                </div>
              )}

              {tab === "orders" && (
                <div className="space-y-2.5">
                  {orders.length === 0 ? (
                    <div className="rounded-2xl border border-orchard-100 bg-white p-8 text-center text-xs text-orchard-900/60">
                      No orders yet. Tap ADD on any mango lot to get started.
                    </div>
                  ) : (
                    orders.map((order) => {
                      const meta = ORDER_STATUS_META[order.status];
                      return (
                        <Link
                          key={order.id}
                          href={`/orders/${order.id}`}
                          className="block rounded-2xl border border-orchard-100 bg-white p-3.5 transition hover:border-orchard-300"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-xs font-extrabold text-orchard-900">
                              {order.orderNumber}
                            </span>
                            <span
                              className={cn(
                                "rounded-md border px-2 py-0.5 text-[10px] font-bold",
                                meta.badgeClass
                              )}
                            >
                              {meta.label}
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-semibold text-orchard-800">
                            {order.sellerName}
                          </p>
                          <p className="mt-0.5 text-[11px] text-orchard-900/55">
                            {order.items
                              .map((i) => `${i.quantityKg} kg ${i.variety}`)
                              .join(" · ")}
                          </p>
                          <div className="mt-2 flex items-center justify-between border-t border-orchard-50 pt-2 text-xs">
                            <span className="text-[11px] text-orchard-900/50">
                              {formatDate(order.createdAt)}
                            </span>
                            <span className="font-display font-extrabold text-orchard-900 tabular-nums">
                              {formatINR(order.totalAmount)}
                            </span>
                          </div>
                        </Link>
                      );
                    })
                  )}
                </div>
              )}

              {tab === "messages" && (
                <div className="flex h-full min-h-[420px] flex-col gap-2.5">
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {conversations.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setActiveConvId(c.id)}
                        className={cn(
                          "shrink-0 rounded-lg border px-3 py-1.5 text-[11px] font-bold transition",
                          activeConv?.id === c.id
                            ? "border-orchard-700 bg-orchard-700 text-white"
                            : "border-orchard-200 bg-white text-orchard-800"
                        )}
                      >
                        {c.peerName.split("·")[0].trim()}
                      </button>
                    ))}
                  </div>

                  {activeConv ? (
                    <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-orchard-100 bg-white">
                      <div className="border-b border-orchard-100 bg-orchard-50/70 px-3.5 py-2.5">
                        <p className="truncate text-xs font-extrabold text-orchard-900">
                          {activeConv.peerName}
                        </p>
                      </div>
                      <div className="flex-1 space-y-2 overflow-y-auto p-3">
                        {activeConv.messages.map((m) => (
                          <div
                            key={m.id}
                            className={cn(
                              "flex",
                              m.sender === "me"
                                ? "justify-end"
                                : "justify-start"
                            )}
                          >
                            <div
                              className={cn(
                                "max-w-[82%] rounded-2xl px-3 py-2 text-xs leading-relaxed",
                                m.sender === "me"
                                  ? "bg-orchard-700 text-white"
                                  : "bg-orchard-50 text-orchard-900"
                              )}
                            >
                              {m.body}
                            </div>
                          </div>
                        ))}
                      </div>
                      <form
                        onSubmit={handleSendMsg}
                        className="flex gap-2 border-t border-orchard-100 p-2.5"
                      >
                        <input
                          value={msgDraft}
                          onChange={(e) => setMsgDraft(e.target.value)}
                          placeholder="Write a reply..."
                          className="input flex-1 py-1.5 text-xs"
                        />
                        <button
                          type="submit"
                          aria-label="Send message"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orchard-700 text-white"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    </div>
                  ) : null}
                </div>
              )}

              {tab === "profile" && (
                <div className="space-y-3.5">
                  <div className="flex flex-col items-center rounded-2xl bg-orchard-900 p-5 text-center text-white">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-mango-400 font-display text-lg font-extrabold text-orchard-950">
                      {user.avatarInitials}
                    </div>
                    <h2 className="mt-2 font-display text-base font-extrabold">
                      {user.fullName}
                    </h2>
                    <p className="text-xs text-orchard-100/80">{user.email}</p>
                  </div>

                  <div>
                    <p className="mb-1.5 text-[11px] font-bold text-orchard-900/60">
                      Switch Role
                    </p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {ROLES.map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setRole(r)}
                          className={cn(
                            "rounded-lg border py-1.5 text-[11px] font-bold capitalize transition",
                            user.role === r
                              ? "border-orchard-700 bg-orchard-700 text-white"
                              : "border-orchard-200 bg-white text-orchard-800"
                          )}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowLangPicker((v) => !v)}
                    className="flex w-full items-center gap-2.5 rounded-xl border border-orchard-100 bg-white px-3.5 py-2.5 text-left text-xs font-bold text-orchard-900"
                  >
                    <Globe className="h-4 w-4 text-orchard-700" />
                    <span className="flex-1">
                      Language: {locale.toUpperCase()} ({locales.length} Indian
                      languages)
                    </span>
                    <ChevronRight className="h-4 w-4 text-orchard-900/35" />
                  </button>

                  {showLangPicker && (
                    <div className="grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto rounded-xl border border-orchard-100 bg-white p-2">
                      {locales.map((l) => (
                        <button
                          key={l.code}
                          type="button"
                          onClick={() => {
                            setLocale(l.code);
                            setShowLangPicker(false);
                          }}
                          className={cn(
                            "rounded-lg px-2 py-1.5 text-left text-[11px] font-semibold",
                            locale === l.code
                              ? "bg-orchard-700 text-white"
                              : "bg-orchard-50/70 text-orchard-900"
                          )}
                        >
                          {l.nativeName}
                        </button>
                      ))}
                    </div>
                  )}

                  <PWAInstallButton variant="primary" alwaysShowGuide />

                  <div className="overflow-hidden rounded-2xl border border-orchard-100 bg-white">
                    {[
                      {
                        label: "Buyer Dashboard",
                        icon: ShoppingBag,
                        href: "/dashboard/buyer",
                      },
                      {
                        label: "Farmer Orchard Console",
                        icon: Leaf,
                        href: "/dashboard/farmer",
                      },
                      {
                        label: "Seller & Wholesaler Hub",
                        icon: Store,
                        href: "/dashboard/seller",
                      },
                      {
                        label: "AI Mango Studio",
                        icon: Smartphone,
                        href: "/ai-studio",
                      },
                      {
                        label: "Sign In / Register (API)",
                        icon: Lock,
                        href: "/auth",
                      },
                    ].map((row, idx, arr) => {
                      const Icon = row.icon;
                      return (
                        <Link
                          key={row.label}
                          href={row.href}
                          className={cn(
                            "flex items-center gap-3 px-4 py-3 text-xs font-bold text-orchard-900 hover:bg-orchard-50",
                            idx < arr.length - 1 &&
                              "border-b border-orchard-50"
                          )}
                        >
                          <Icon className="h-4 w-4 text-orchard-700" />
                          <span className="flex-1">{row.label}</span>
                          <ChevronRight className="h-4 w-4 text-orchard-900/35" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Zepto / Blinkit Floating Green Cart Bar inside Mobile Frame */}
            {cart.length > 0 && (
              <div className="absolute bottom-[4.4rem] left-3 right-3 z-20">
                <button
                  type="button"
                  onClick={openCartDrawer}
                  className="flex h-11 w-full items-center justify-between rounded-xl bg-orchard-700 px-3.5 text-white shadow-lg transition hover:bg-orchard-800 active:scale-[0.98]"
                >
                  <div className="text-left leading-tight tabular-nums">
                    <span className="block text-[10px] text-orchard-100">
                      {cart.length} {cart.length === 1 ? "lot" : "lots"} ·{" "}
                      {cartKg} kg
                    </span>
                    <span className="font-display text-xs font-extrabold">
                      {formatINR(cartTotal)}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-xs font-extrabold">
                    View Cart <ChevronRight className="h-4 w-4" />
                  </span>
                </button>
              </div>
            )}

            {/* Bottom 5-Tab Bar */}
            <div className="grid h-16 shrink-0 grid-cols-5 border-t border-orchard-100 bg-white pb-[env(safe-area-inset-bottom)]">
              {(
                [
                  { id: "home", label: "Home", icon: Home },
                  { id: "market", label: "Market", icon: Store },
                  {
                    id: "orders",
                    label: "Orders",
                    icon: Package,
                    badge: activeOrders.length,
                  },
                  { id: "messages", label: "Messages", icon: MessageCircle },
                  { id: "profile", label: "Profile", icon: User },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition",
                      active ? "text-orchard-700" : "text-orchard-900/45"
                    )}
                  >
                    <div className="relative">
                      <Icon
                        className={cn("h-5 w-5", active && "stroke-[2.5]")}
                      />
                      {"badge" in item && item.badge > 0 && (
                        <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-mango-400 px-1 text-[9px] font-extrabold text-orchard-950">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Side Info Panel (Desktop) */}
        <div className="hidden space-y-5 lg:col-span-7 lg:block">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-orchard-700">
              Quick-Commerce Mobile App
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-extrabold text-orchard-900">
              Zepto, Blinkit & BigBasket style — built for mangoes.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-orchard-900/70">
              Browse by variety thumbnail tiles, tap ADD for instant cart
              steppers, switch delivery slots and pincodes, and check out from
              the floating cart bar. Install it on Android or iOS as a
              home-screen app, or build the included React Native + Expo project.
            </p>
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-orchard-100 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <img
                src="/pwa-192x192.png"
                alt="Mango Market"
                className="h-12 w-12 shrink-0 rounded-xl border border-orchard-100"
              />
              <div>
                <h3 className="font-display text-sm font-extrabold text-orchard-900">
                  Install Mango Market on Your Phone
                </h3>
                <p className="text-xs text-orchard-900/60">
                  Standalone full-screen app on Android Chrome and iOS Safari.
                </p>
              </div>
            </div>
            <PWAInstallButton
              variant="compact"
              alwaysShowGuide
              className="shrink-0 px-4 py-2"
            />
          </div>

          <div className="rounded-2xl border border-orchard-100 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-orchard-700" />
                <h3 className="font-display text-sm font-extrabold text-orchard-900">
                  Native React Native + Expo Project
                </h3>
              </div>
              <span className="text-[11px] font-semibold text-orchard-700">
                mango-market/apps/mobile
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-orchard-800">
                  <span>Run locally with Expo Go</span>
                  <button
                    type="button"
                    onClick={() => copySnippet("cli", CLI_SNIPPET)}
                    className="inline-flex items-center gap-1 text-orchard-700 hover:underline"
                  >
                    {copiedKey === "cli" ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedKey === "cli" ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-orchard-950 p-3 font-mono text-xs text-orchard-100">
                  {CLI_SNIPPET}
                </pre>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-orchard-800">
                  <span>Build Android APK / AAB / iOS (EAS)</span>
                  <button
                    type="button"
                    onClick={() => copySnippet("eas", EAS_SNIPPET)}
                    className="inline-flex items-center gap-1 text-orchard-700 hover:underline"
                  >
                    {copiedKey === "eas" ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedKey === "eas" ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-orchard-950 p-3 font-mono text-xs text-orchard-100">
                  {EAS_SNIPPET}
                </pre>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/" className="btn-secondary text-xs">
                Open Storefront <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/marketplace" className="btn-ghost text-xs">
                Full Catalogue
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
