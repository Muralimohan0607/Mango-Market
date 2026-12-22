"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingCart,
  Store,
  Tag,
  Trash2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatINR } from "@/lib/utils";

export default function CartPage() {
  const {
    cart,
    treatmentCart,
    treatmentLiquids,
    listings,
    sellers,
    updateCartQty,
    removeFromCart,
    updateTreatmentCartQty,
    removeTreatmentFromCart,
    clearCart,
    pushToast,
  } = useStore();
  const [promo, setPromo] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);

  const enriched = cart
    .map((item) => {
      const listing = listings.find((l) => l.id === item.listingId);
      if (!listing) return null;
      const seller = sellers.find((s) => s.id === listing.sellerId);
      return { ...item, listing, seller };
    })
    .filter(Boolean) as {
    listingId: string;
    quantityKg: number;
    listing: (typeof listings)[number];
    seller?: (typeof sellers)[number];
  }[];

  // Group by seller for multi-seller fulfilment transparency
  const groups = new Map<string, typeof enriched>();
  for (const row of enriched) {
    const key = row.listing.sellerId;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }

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

  const treatmentGroups = new Map<string, typeof enrichedTreatments>();
  for (const row of enrichedTreatments) {
    const key = row.product.sellerName;
    treatmentGroups.set(key, [...(treatmentGroups.get(key) ?? []), row]);
  }

  const totalItems = enriched.length + enrichedTreatments.length;
  const totalGroups = groups.size + treatmentGroups.size;

  const mangoSubtotal = enriched.reduce((s, r) => s + r.listing.pricePerKg * r.quantityKg, 0);
  const treatmentSubtotal = enrichedTreatments.reduce(
    (s, r) => s + r.product.pricePerUnit * r.quantity,
    0
  );
  const subtotal = mangoSubtotal + treatmentSubtotal;

  const mangoShipping = Array.from(groups.values()).reduce((fee, g) => {
    const gSub = g.reduce((s, r) => s + r.listing.pricePerKg * r.quantityKg, 0);
    return fee + (gSub >= 10000 ? 0 : 350);
  }, 0);
  const treatmentShipping = Array.from(treatmentGroups.values()).reduce((fee, g) => {
    const gSub = g.reduce((s, r) => s + r.product.pricePerUnit * r.quantity, 0);
    return fee + (gSub >= 2500 ? 0 : 120);
  }, 0);
  const shipping = mangoShipping + treatmentShipping;
  const discount = appliedPromo === "MANGO10" ? Math.round(subtotal * 0.1) : 0;
  const total = Math.max(0, subtotal + shipping - discount);

  function applyPromo(e: React.FormEvent) {
    e.preventDefault();
    if (promo.trim().toUpperCase() === "MANGO10") {
      setAppliedPromo("MANGO10");
      pushToast({ title: "Promo applied!", description: "10% demo discount active.", variant: "success" });
    } else {
      pushToast({ title: "Invalid promo code", description: "Try code MANGO10 for 10% off.", variant: "warning" });
    }
  }

  if (totalItems === 0) {
    return (
      <div className="container-app py-16">
        <EmptyState
          icon={<ShoppingCart className="h-6 w-6" />}
          title="Your mango cart is empty"
          description="Explore fresh harvests from verified growers across India and add your favourite crates."
          actionLabel="Browse Marketplace"
          actionHref="/marketplace"
        />
      </div>
    );
  }

  return (
    <div className="container-app py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-orchard-200/70 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-orchard-900">Shopping Cart</h1>
          <p className="mt-1 text-sm text-orchard-900/65">
            {totalItems} item(s) grouped across {totalGroups} seller fulfilment shipment(s).
          </p>
        </div>
        <button type="button" onClick={clearCart} className="btn-ghost text-red-600 hover:bg-red-50">
          <Trash2 className="h-4 w-4" />
          Clear cart
        </button>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Grouped items */}
        <div className="space-y-5 lg:col-span-8">
          {Array.from(groups.entries()).map(([sellerId, rows]) => {
            const seller = rows[0].seller;
            const gSub = rows.reduce((s, r) => s + r.listing.pricePerKg * r.quantityKg, 0);
            return (
              <div key={sellerId} className="card overflow-hidden">
                <div className="flex items-center justify-between border-b border-orchard-100 bg-orchard-50/70 px-5 py-3 text-xs">
                  <Link
                    href={`/sellers/${sellerId}`}
                    className="inline-flex items-center gap-1.5 font-bold text-orchard-900 hover:underline"
                  >
                    <Store className="h-4 w-4 text-orchard-600" />
                    {seller?.farmOrBusiness ?? "Verified Seller"}
                  </Link>
                  <span className="font-semibold text-orchard-700">
                    {gSub >= 10000 ? "Free cold-line shipping" : "Shipping ₹350 (free ≥ ₹10,000)"}
                  </span>
                </div>

                <div className="divide-y divide-orchard-100">
                  {rows.map(({ listing, quantityKg }) => (
                    <div
                      key={listing.id}
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <img
                        src={listing.images[0]}
                        alt={listing.title}
                        className="h-24 w-28 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/listings/${listing.id}`}
                          className="font-bold text-orchard-900 hover:text-orchard-700"
                        >
                          {listing.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-orchard-900/60">
                          {listing.grade} · {formatINR(listing.pricePerKg)}/kg · Min{" "}
                          {listing.minOrderKg} kg
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <div className="inline-flex items-center rounded-lg border border-orchard-200 bg-white">
                            <button
                              type="button"
                              onClick={() => updateCartQty(listing.id, quantityKg - 5)}
                              className="p-1.5 hover:bg-orchard-50"
                              aria-label="Decrease kg"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="px-3 text-xs font-bold text-orchard-900">
                              {quantityKg} kg
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(listing.id, quantityKg + 5)}
                              className="p-1.5 hover:bg-orchard-50"
                              aria-label="Increase kg"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(listing.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="font-display text-lg font-extrabold text-orchard-900">
                          {formatINR(listing.pricePerKg * quantityKg)}
                        </p>
                        <p className="text-[11px] text-orchard-900/50">
                          {listing.availableQuantityKg} kg left
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {Array.from(treatmentGroups.entries()).map(([sellerName, rows]) => {
            const gSub = rows.reduce((s, r) => s + r.product.pricePerUnit * r.quantity, 0);
            return (
              <div key={sellerName} className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-mango-100 bg-mango-50/70 px-5 py-3 text-xs">
                  <Link
                    href="/crop-care#liquids"
                    className="inline-flex items-center gap-1.5 font-bold text-orchard-900 hover:underline"
                  >
                    <Store className="h-4 w-4 text-mango-700" />
                    {sellerName} · Crop Care Liquids
                  </Link>
                  <span className="font-semibold text-mango-900">
                    {gSub >= 2500 ? "Free agri-parcel shipping" : "Shipping ₹120 (free ≥ ₹2,500)"}
                  </span>
                </div>

                <div className="divide-y divide-orchard-100">
                  {rows.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="h-24 w-28 shrink-0 rounded-xl bg-mango-50 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          href="/crop-care#liquids"
                          className="font-bold text-orchard-900 hover:text-orchard-700"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-orchard-900/60">
                          {product.packSizeLabel} · {product.activeIngredient}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <div className="inline-flex items-center rounded-lg border border-orchard-200 bg-white">
                            <button
                              type="button"
                              onClick={() => updateTreatmentCartQty(product.id, quantity - 1)}
                              className="p-1.5 hover:bg-orchard-50"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="px-3 text-xs font-bold text-orchard-900 tabular-nums">
                              {quantity} {product.unitLabel}(s)
                            </span>
                            <button
                              type="button"
                              onClick={() => updateTreatmentCartQty(product.id, quantity + 1)}
                              className="p-1.5 hover:bg-orchard-50"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeTreatmentFromCart(product.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <p className="font-display text-lg font-extrabold text-orchard-900 tabular-nums">
                          {formatINR(product.pricePerUnit * quantity)}
                        </p>
                        <p className="text-[11px] text-orchard-900/50 tabular-nums">
                          {product.availableUnits} in stock
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="card sticky top-28 space-y-5 p-6">
            <h2 className="text-lg font-extrabold text-orchard-900">Order Summary</h2>

            <form onSubmit={applyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-600/70" />
                <input
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                  placeholder="Promo code (MANGO10)"
                  className="input pl-9 text-xs"
                />
              </div>
              <button type="submit" className="btn-secondary px-3.5 py-2 text-xs">
                Apply
              </button>
            </form>

            <div className="space-y-2.5 border-y border-orchard-100 py-4 text-sm">
              <div className="flex justify-between text-orchard-900/75">
                <span>Subtotal</span>
                <span className="font-semibold text-orchard-900">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-orchard-900/75">
                <span>Shipping ({totalGroups} group{totalGroups > 1 ? "s" : ""})</span>
                <span className="font-semibold text-orchard-900">
                  {shipping === 0 ? "Free" : formatINR(shipping)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-orchard-700">
                  <span>Promo ({appliedPromo})</span>
                  <span className="font-bold">−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 text-base font-extrabold text-orchard-900">
                <span>Estimated Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <Link
              href={appliedPromo ? `/checkout?promo=${appliedPromo}` : "/checkout"}
              className="btn-mango w-full py-3"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="text-center text-[11px] text-orchard-900/50">
              Demo checkout reserves local stock and creates trackable orders. No real money is charged.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
