"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import type { Order } from "@/lib/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn, formatINR } from "@/lib/utils";

const PAYMENT_METHODS: { value: Order["paymentMethod"]; desc: string }[] = [
  { value: "UPI (Demo)", desc: "Instant UPI intent simulation (no charge)" },
  { value: "Bank Transfer (Demo)", desc: "NEFT / RTGS reference workflow" },
  { value: "Card (Demo)", desc: "Credit / debit gateway simulation" },
  { value: "Cash on Pickup (Demo)", desc: "Pay at packhouse dispatch gate" },
];

function CheckoutContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, cart, listings, placeOrdersFromCart } = useStore();
  const { locale, t, formatCurrency } = useI18n();

  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [address, setAddress] = useState(user.address);
  const [city, setCity] = useState(user.district);
  const [state, setState] = useState(user.state);
  const [pincode, setPincode] = useState(user.pincode);
  const [paymentMethod, setPaymentMethod] = useState<Order["paymentMethod"]>("UPI (Demo)");
  const [promoCode, setPromoCode] = useState(params.get("promo") ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const enriched = cart
    .map((item) => {
      const listing = listings.find((l) => l.id === item.listingId);
      return listing ? { ...item, listing } : null;
    })
    .filter(Boolean) as { listingId: string; quantityKg: number; listing: (typeof listings)[number] }[];

  const subtotal = enriched.reduce((s, r) => s + r.listing.pricePerKg * r.quantityKg, 0);
  const shipping = subtotal >= 10000 ? 0 : 350;
  const discount = promoCode.trim().toUpperCase() === "MANGO10" ? Math.round(subtotal * 0.1) : 0;
  const total = Math.max(0, subtotal + shipping - discount);

  if (enriched.length === 0) {
    return (
      <div className="container-app py-16">
        <EmptyState
          icon={<ShoppingCart className="h-6 w-6" />}
          title="Nothing to check out"
          description="Add mango lots to your cart before proceeding to checkout."
          actionLabel="Browse Catalogue"
          actionHref="/marketplace"
        />
      </div>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !phone.trim() || !address.trim() || !pincode.trim()) {
      setError("Please fill in all required delivery fields.");
      return;
    }
    setSubmitting(true);
    const fullAddress = `${address.trim()}, ${city.trim()}, ${state.trim()} ${pincode.trim()} (${fullName.trim()} · ${phone.trim()})`;
    const result = placeOrdersFromCart({
      shippingAddress: fullAddress,
      paymentMethod,
      promoCode,
    });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error ?? "Could not complete checkout.");
      return;
    }
    if (result.orderIds && result.orderIds.length === 1) {
      router.push(`/orders/${result.orderIds[0]}`);
    } else {
      router.push("/orders");
    }
  }

  return (
    <div className="container-app py-8 sm:py-10">
      <Link
        href="/cart"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-orchard-700 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Cart
      </Link>
      <h1 className="text-3xl font-extrabold text-orchard-900">Checkout</h1>
      <p className="mt-1 text-sm text-orchard-900/65">
        Demo transaction mode — no payment gateway credentials are charged.
      </p>
      {locale !== "en" && (
        <div className="mt-4 rounded-xl border border-mango-300 bg-mango-50 p-3.5 text-xs text-mango-900">
          <strong>Translation review policy:</strong> {t.common.paymentLegalNotice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Form column */}
        <div className="space-y-6 lg:col-span-7">
          <div className="card p-6">
            <h2 className="text-lg font-bold text-orchard-900">1. Delivery Details</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Full Name *</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Phone Number *</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Street / Mandi / Warehouse Address *</label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">City / District *</label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">State *</label>
                <input
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">PIN Code *</label>
                <input
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Promo Code</label>
                <input
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Try MANGO10"
                  className="input"
                />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-orchard-900">
              <CreditCard className="h-5 w-5 text-orchard-600" />
              2. Payment Method (Demo)
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PAYMENT_METHODS.map((pm) => {
                const selected = paymentMethod === pm.value;
                return (
                  <button
                    key={pm.value}
                    type="button"
                    onClick={() => setPaymentMethod(pm.value)}
                    className={cn(
                      "rounded-2xl border p-4 text-left transition",
                      selected
                        ? "border-orchard-600 bg-orchard-50 ring-2 ring-orchard-500/20"
                        : "border-orchard-200 bg-white hover:bg-orchard-50/40"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-orchard-900">{pm.value}</span>
                      {selected && <CheckCircle2 className="h-4 w-4 text-orchard-600" />}
                    </div>
                    <p className="mt-1 text-xs text-orchard-900/60">{pm.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="card sticky top-28 p-6">
            <h2 className="text-lg font-bold text-orchard-900">Order Review</h2>
            <div className="mt-4 space-y-3 divide-y divide-orchard-100">
              {enriched.map(({ listing, quantityKg }) => (
                <div key={listing.id} className="flex items-center gap-3 pt-3 first:pt-0">
                  <img
                    src={listing.images[0]}
                    alt=""
                    className="h-14 w-16 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-orchard-900">{listing.title}</p>
                    <p className="text-xs text-orchard-900/60">
                      {quantityKg} kg × {formatINR(listing.pricePerKg)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-orchard-900">
                    {formatINR(listing.pricePerKg * quantityKg)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-orchard-100 pt-4 text-sm">
              <div className="flex justify-between text-orchard-900/75">
                <span>Subtotal</span>
                <span className="font-semibold text-orchard-900">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-orchard-900/75">
                <span>Shipping (est.)</span>
                <span className="font-semibold text-orchard-900">
                  {shipping === 0 ? "Free" : formatINR(shipping)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-orchard-700">
                  <span>Discount (MANGO10)</span>
                  <span className="font-bold">−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 text-lg font-extrabold text-orchard-900">
                <span>Total Due (Demo)</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-mango mt-6 w-full py-3 text-sm"
            >
              <ShieldCheck className="h-4 w-4" />
              {submitting ? "Placing Order…" : `Place Demo Order · ${formatINR(total)}`}
            </button>
            <p className="mt-3 text-center text-[11px] text-orchard-900/50">
              Never stores card details. Production payments require signed webhook verification.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="container-app py-16 text-center text-sm text-orchard-700">
          Loading checkout…
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
