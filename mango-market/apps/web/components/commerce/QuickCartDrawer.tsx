"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Clock,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useQuickCommerce, DELIVERY_SLOTS } from "@/lib/quick-commerce";
import { cn, formatINR } from "@/lib/utils";

const FREE_DELIVERY_THRESHOLD = 10000;

export function QuickCartDrawer() {
  const {
    cart,
    treatmentCart,
    treatmentLiquids,
    listings,
    updateCartQty,
    removeFromCart,
    updateTreatmentCartQty,
    removeTreatmentFromCart,
    clearCart,
  } = useStore();
  const {
    cartDrawerOpen,
    closeCartDrawer,
    location,
    openLocationModal,
    slot,
    setSlot,
  } = useQuickCommerce();

  const [promoApplied, setPromoApplied] = useState(false);

  if (!cartDrawerOpen) return null;

  const enriched = cart
    .map((item) => {
      const listing = listings.find((l) => l.id === item.listingId);
      return listing ? { ...item, listing } : null;
    })
    .filter(Boolean) as {
    listingId: string;
    quantityKg: number;
    listing: (typeof listings)[number];
  }[];

  const enrichedTreatments = treatmentCart
    .map((item) => {
      const product = treatmentLiquids.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean) as {
    productId: string;
    quantity: number;
    product: (typeof treatmentLiquids)[number];
  }[];

  const totalCount = enriched.length + enrichedTreatments.length;

  const mangoSubtotal = enriched.reduce(
    (s, r) => s + r.listing.pricePerKg * r.quantityKg,
    0
  );
  const treatmentSubtotal = enrichedTreatments.reduce(
    (s, r) => s + r.product.pricePerUnit * r.quantity,
    0
  );
  const subtotal = mangoSubtotal + treatmentSubtotal;

  const mrpTotal =
    enriched.reduce(
      (s, r) =>
        s +
        (r.listing.originalPricePerKg &&
        r.listing.originalPricePerKg > r.listing.pricePerKg
          ? r.listing.originalPricePerKg
          : r.listing.pricePerKg) *
          r.quantityKg,
      0
    ) +
    enrichedTreatments.reduce(
      (s, r) => s + r.product.originalPricePerUnit * r.quantity,
      0
    );

  const itemSavings = Math.max(0, mrpTotal - subtotal);
  const promoDiscount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const mangoShipping = mangoSubtotal === 0 || mangoSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 350;
  const treatmentShipping =
    treatmentSubtotal === 0 || treatmentSubtotal >= 2500 ? 0 : 120;
  const shipping = mangoShipping + treatmentShipping;
  const grandTotal = Math.max(0, subtotal + shipping - promoDiscount);
  const progressPct = Math.min(
    100,
    Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100)
  );

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-orchard-950/55 backdrop-blur-[2px]"
        onClick={closeCartDrawer}
      />

      {/* Drawer Panel */}
      <aside className="animate-slide-in relative z-10 flex h-full w-full max-w-md flex-col bg-[#f5f7f5] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-orchard-100 bg-white px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-orchard-900">
              My Cart
            </h2>
            <p className="text-xs text-orchard-900/55">
              {totalCount} item(s) · Delivering to {location.city}{" "}
              {location.pincode}
            </p>
          </div>
          <button
            type="button"
            onClick={closeCartDrawer}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-orchard-100 text-orchard-900/70 transition hover:bg-orchard-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {totalCount === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orchard-100 text-orchard-700">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-orchard-900">
              Your basket is empty
            </h3>
            <p className="mt-1.5 max-w-xs text-sm text-orchard-900/60">
              Tap ADD on any fresh mango lot to build your instant basket.
            </p>
            <button
              type="button"
              onClick={closeCartDrawer}
              className="btn-primary mt-5"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <>
            {/* Scrollable Body */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {/* Free delivery progress */}
              <div className="rounded-2xl bg-white p-3.5 shadow-soft">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-orchard-900">
                  <Truck className="h-4 w-4 shrink-0 text-orchard-700" />
                  {remainingForFree === 0 ? (
                    <span className="text-orchard-700">
                      Unlocked FREE cold-chain delivery on this order.
                    </span>
                  ) : (
                    <span>
                      Add{" "}
                      <strong className="tabular-nums">
                        {formatINR(remainingForFree)}
                      </strong>{" "}
                      more for FREE cold-chain delivery
                    </span>
                  )}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-orchard-100">
                  <div
                    className="h-full rounded-full bg-orchard-600 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Delivery Location & Slot */}
              <div className="rounded-2xl bg-white p-3.5 shadow-soft">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <MapPin className="h-4 w-4 text-orchard-700" />
                    <span className="font-bold text-orchard-900">
                      {location.area}, {location.city}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      closeCartDrawer();
                      openLocationModal();
                    }}
                    className="text-xs font-bold text-orchard-700 hover:underline"
                  >
                    Change
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-1.5">
                  {DELIVERY_SLOTS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlot(s.id)}
                      className={cn(
                        "rounded-xl border px-2 py-2 text-left transition",
                        slot === s.id
                          ? "border-orchard-700 bg-orchard-50 text-orchard-900"
                          : "border-orchard-100 bg-white text-orchard-900/65 hover:border-orchard-300"
                      )}
                    >
                      <p className="truncate text-[10px] font-bold">
                        {s.id === "express"
                          ? "Express"
                          : s.id === "morning"
                          ? "7–10 AM"
                          : "2–6 PM"}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] opacity-75">
                        {s.id === "express" ? location.expressEta : "Tomorrow"}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Items List */}
              <div className="overflow-hidden rounded-2xl bg-white shadow-soft">
                <div className="flex items-center justify-between border-b border-orchard-50 px-4 py-2.5 text-[11px] font-semibold text-orchard-900/60">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-orchard-700" />
                    Dispatch via {location.hubName}
                  </span>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="inline-flex items-center gap-1 text-red-600 hover:underline"
                  >
                    <Trash2 className="h-3 w-3" />
                    Clear
                  </button>
                </div>

                <div className="divide-y divide-orchard-50">
                  {enriched.map(({ listing, quantityKg }) => {
                    const stepKg = listing.minOrderKg <= 5 ? listing.minOrderKg : 5;
                    return (
                      <div
                        key={listing.id}
                        className="flex items-center gap-3 px-4 py-3"
                      >
                        <img
                          src={listing.images[0] ?? "/images/alphonso.jpg"}
                          alt={listing.title}
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/listings/${listing.id}`}
                            onClick={closeCartDrawer}
                            className="line-clamp-1 text-xs font-bold text-orchard-900 hover:underline"
                          >
                            {listing.title}
                          </Link>
                          <p className="text-[11px] text-orchard-900/55 tabular-nums">
                            {formatINR(listing.pricePerKg)}/kg · Min{" "}
                            {listing.minOrderKg} kg
                          </p>
                          <button
                            type="button"
                            onClick={() => removeFromCart(listing.id)}
                            className="mt-0.5 text-[10px] font-semibold text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>

                        <div className="flex flex-col items-end gap-1.5">
                          <div className="inline-flex items-center overflow-hidden rounded-lg bg-orchard-700 text-white">
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQty(
                                  listing.id,
                                  quantityKg <= listing.minOrderKg
                                    ? 0
                                    : Math.max(listing.minOrderKg, quantityKg - stepKg)
                                )
                              }
                              aria-label="Decrease quantity"
                              className="flex h-7 w-7 items-center justify-center hover:bg-orchard-800"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-[36px] text-center text-[11px] font-bold tabular-nums">
                              {quantityKg}kg
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQty(listing.id, quantityKg + stepKg)
                              }
                              aria-label="Increase quantity"
                              className="flex h-7 w-7 items-center justify-center hover:bg-orchard-800"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-xs font-extrabold text-orchard-900 tabular-nums">
                            {formatINR(listing.pricePerKg * quantityKg)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  {enrichedTreatments.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 px-4 py-3"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 shrink-0 rounded-xl bg-mango-50 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          href="/crop-care#liquids"
                          onClick={closeCartDrawer}
                          className="line-clamp-1 text-xs font-bold text-orchard-900 hover:underline"
                        >
                          {product.name}
                        </Link>
                        <p className="text-[11px] text-orchard-900/55 tabular-nums">
                          {product.packSizeLabel} · {formatINR(product.pricePerUnit)}/{product.unitLabel}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeTreatmentFromCart(product.id)}
                          className="mt-0.5 text-[10px] font-semibold text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="flex flex-col items-end gap-1.5">
                        <div className="inline-flex items-center overflow-hidden rounded-lg bg-orchard-700 text-white">
                          <button
                            type="button"
                            onClick={() => updateTreatmentCartQty(product.id, quantity - 1)}
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center hover:bg-orchard-800"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[30px] text-center text-[11px] font-bold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateTreatmentCartQty(product.id, quantity + 1)}
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center hover:bg-orchard-800"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-xs font-extrabold text-orchard-900 tabular-nums">
                          {formatINR(product.pricePerUnit * quantity)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Coupon Box */}
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3.5 shadow-soft">
                <div className="flex items-center gap-2.5">
                  <Tag className="h-4 w-4 text-orchard-700" />
                  <div className="text-xs">
                    <p className="font-bold text-orchard-900">
                      {promoApplied ? "MANGO10 applied" : "Use code MANGO10"}
                    </p>
                    <p className="text-[11px] text-orchard-900/55">
                      {promoApplied
                        ? `You saved ${formatINR(promoDiscount)} (10% demo off)`
                        : "Save 10% instantly on demo orders"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPromoApplied((v) => !v)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-bold transition",
                    promoApplied
                      ? "bg-red-50 text-red-700 hover:bg-red-100"
                      : "bg-orchard-50 text-orchard-800 hover:bg-orchard-100"
                  )}
                >
                  {promoApplied ? "Remove" : "Apply"}
                </button>
              </div>

              {/* Bill Summary */}
              <div className="space-y-2 rounded-2xl bg-white p-4 text-xs shadow-soft">
                <h3 className="font-display text-sm font-extrabold text-orchard-900">
                  Bill Details
                </h3>
                <div className="flex justify-between text-orchard-900/70">
                  <span>Items total</span>
                  <span className="font-semibold tabular-nums">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-orchard-900/70">
                  <span>Cold-chain delivery</span>
                  <span
                    className={cn(
                      "font-semibold tabular-nums",
                      shipping === 0 && "text-orchard-700"
                    )}
                  >
                    {shipping === 0 ? "FREE" : formatINR(shipping)}
                  </span>
                </div>
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-orchard-700">
                    <span>Promo (MANGO10)</span>
                    <span className="font-semibold tabular-nums">
                      -{formatINR(promoDiscount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-orchard-100 pt-2.5 text-sm font-extrabold text-orchard-900">
                  <span>Grand Total</span>
                  <span className="tabular-nums">{formatINR(grandTotal)}</span>
                </div>
                {itemSavings + promoDiscount > 0 && (
                  <p className="rounded-lg bg-orchard-50 px-3 py-1.5 text-[11px] font-semibold text-orchard-800 tabular-nums">
                    Total savings on this order:{" "}
                    {formatINR(itemSavings + promoDiscount)}
                  </p>
                )}
              </div>
            </div>

            {/* Pinned Checkout Footer */}
            <div className="border-t border-orchard-100 bg-white p-4">
              <Link
                href={promoApplied ? "/checkout?promo=MANGO10" : "/checkout"}
                onClick={closeCartDrawer}
                className="flex h-12 w-full items-center justify-between rounded-xl bg-orchard-700 px-5 text-sm font-extrabold text-white transition hover:bg-orchard-800 active:scale-[0.99]"
              >
                <div className="text-left leading-tight">
                  <span className="block text-[11px] font-medium text-orchard-100 tabular-nums">
                    {formatINR(grandTotal)} total
                  </span>
                  <span className="text-sm font-extrabold">Proceed to Pay</span>
                </div>
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
