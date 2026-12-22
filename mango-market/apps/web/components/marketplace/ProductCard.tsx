"use client";

import Link from "next/link";
import { Clock, Heart, Minus, Plus, Star } from "lucide-react";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { useQuickCommerce } from "@/lib/quick-commerce";
import type { MangoListing } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProductCard({
  listing,
  layout = "grid",
  compact = false,
}: {
  listing: MangoListing;
  layout?: "grid" | "list";
  compact?: boolean;
}) {
  const { sellers, cart, wishlist, toggleWishlist, addToCart, updateCartQty } =
    useStore();
  const { formatCurrency, formatNumber } = useI18n();
  const { location } = useQuickCommerce();

  const seller = sellers.find((s) => s.id === listing.sellerId);
  const saved = wishlist.includes(listing.id);
  const soldOut =
    listing.availableQuantityKg <= 0 || listing.status === "sold_out";

  const cartItem = cart.find((c) => c.listingId === listing.id);
  const inCartQty = cartItem?.quantityKg ?? 0;
  const stepKg = listing.minOrderKg <= 5 ? listing.minOrderKg : 5;

  const discountPct =
    listing.originalPricePerKg && listing.originalPricePerKg > listing.pricePerKg
      ? Math.round(
          ((listing.originalPricePerKg - listing.pricePerKg) /
            listing.originalPricePerKg) *
            100
        )
      : 0;

  function handleIncrement(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (soldOut) return;
    if (inCartQty === 0) {
      addToCart(listing.id, listing.minOrderKg);
    } else {
      updateCartQty(listing.id, inCartQty + stepKg);
    }
  }

  function handleDecrement(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (inCartQty <= listing.minOrderKg) {
      updateCartQty(listing.id, 0);
    } else {
      updateCartQty(listing.id, Math.max(listing.minOrderKg, inCartQty - stepKg));
    }
  }

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-mango-200/75 bg-white transition duration-200 hover:-translate-y-1 hover:border-mango-400 hover:shadow-card",
        layout === "list" && "sm:flex-row"
      )}
    >
      {/* Product Image */}
      <div
        className={cn(
          "relative overflow-hidden bg-orchard-50",
          layout === "list"
            ? "aspect-[4/3] sm:w-56 sm:shrink-0"
            : compact
            ? "aspect-square"
            : "aspect-[4/3]"
        )}
      >
        <Link href={`/listings/${listing.id}`} className="block h-full w-full">
          <img
            src={listing.images[0] ?? "/images/alphonso.jpg"}
            alt={listing.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Single clean offer tag (only when discounted) */}
        {discountPct > 0 && !soldOut && (
          <span className="absolute left-2.5 top-2.5 rounded-md bg-gradient-to-r from-mango-400 to-saffron-500 px-2 py-0.5 text-[10px] font-extrabold tracking-tight text-orchard-950 shadow-sm tabular-nums">
            {discountPct}% OFF
          </span>
        )}

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(listing.id)}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-orchard-900/70 backdrop-blur-sm transition hover:text-red-500 active:scale-90",
            saved && "text-red-500"
          )}
        >
          <Heart className={cn("h-4 w-4", saved && "fill-current")} />
        </button>

        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-orchard-950/55">
            <span className="rounded-md bg-white px-3 py-1 text-[11px] font-bold text-red-700">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div
        className={cn(
          "flex flex-1 flex-col",
          compact ? "p-2.5 sm:p-3" : "p-3.5 sm:p-4"
        )}
      >
        {/* Unboxed delivery + rating metadata */}
        <div className="flex items-center justify-between gap-2 text-[11px] text-orchard-900/55">
          <span className="inline-flex items-center gap-1 truncate font-medium">
            <Clock className="h-3 w-3 shrink-0 text-orchard-700" />
            {location.expressEta}
          </span>
          <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-orchard-900 tabular-nums">
            <Star className="h-3 w-3 fill-mango-400 text-mango-400" />
            {listing.rating > 0 ? listing.rating.toFixed(1) : "New"}
          </span>
        </div>

        {/* Title */}
        <Link href={`/listings/${listing.id}`} className="mt-1.5 block">
          <h3
            className={cn(
              "line-clamp-2 font-display font-bold leading-snug text-orchard-900 transition group-hover:text-orchard-700",
              compact ? "text-xs sm:text-[13px] min-h-[2.2rem]" : "text-sm sm:text-[15px] min-h-[2.5rem]"
            )}
          >
            {listing.title}
          </h3>
        </Link>

        {/* Quiet unboxed origin + spec metadata */}
        <p className="mt-1 truncate text-[11px] text-orchard-900/55">
          <span>Min {listing.minOrderKg} kg</span>
          <span aria-hidden="true"> · </span>
          <span>{listing.district}</span>
          {listing.giTagged ? (
            <>
              <span aria-hidden="true"> · </span>
              <span className="font-semibold text-orchard-800">GI Tag</span>
            </>
          ) : listing.isOrganic ? (
            <>
              <span aria-hidden="true"> · </span>
              <span className="font-semibold text-orchard-800">Organic</span>
            </>
          ) : null}
        </p>

        {!compact && seller && (
          <Link
            href={`/sellers/${seller.id}`}
            className="mt-0.5 truncate text-[11px] font-medium text-orchard-700 hover:underline"
          >
            {seller.farmOrBusiness}
            <span className="text-orchard-900/45">
              {" "}
              · {formatNumber(listing.availableQuantityKg)} kg left
            </span>
          </Link>
        )}

        {layout === "list" && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-orchard-900/65">
            {listing.description}
          </p>
        )}

        {/* Bottom Price + Signature ADD / Stepper */}
        <div
          className={cn(
            "mt-auto flex items-center justify-between gap-2",
            compact ? "pt-2.5" : "pt-3"
          )}
        >
          <div className="min-w-0 leading-tight">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span
                className={cn(
                  "font-display font-extrabold text-orchard-900",
                  compact ? "text-sm" : "text-base sm:text-[17px]"
                )}
              >
                {formatCurrency(listing.pricePerKg)}
              </span>
              <span className="text-[10px] font-medium text-orchard-900/50">
                /kg
              </span>
            </div>
            {listing.originalPricePerKg &&
            listing.originalPricePerKg > listing.pricePerKg ? (
              <span className="text-[10px] text-orchard-900/40 line-through tabular-nums">
                {formatCurrency(listing.originalPricePerKg)}/kg
              </span>
            ) : (
              <span className="text-[10px] text-orchard-900/45">
                {listing.grade}
              </span>
            )}
          </div>

          {inCartQty === 0 ? (
            <button
              type="button"
              disabled={soldOut}
              onClick={handleIncrement}
              className={cn(
                "shrink-0 rounded-lg border border-orchard-600 bg-orchard-50 font-extrabold tracking-wide text-orchard-800 transition hover:bg-orchard-700 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap",
                compact ? "px-3 py-1.5 text-[11px]" : "px-4 py-2 text-xs"
              )}
            >
              ADD
            </button>
          ) : (
            <div className="inline-flex shrink-0 items-center overflow-hidden rounded-lg bg-orchard-700 text-white shadow-sm">
              <button
                type="button"
                onClick={handleDecrement}
                aria-label="Decrease quantity"
                className={cn(
                  "flex items-center justify-center transition hover:bg-orchard-800 active:scale-90",
                  compact ? "h-7 w-7" : "h-8 w-8"
                )}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span
                className={cn(
                  "px-1.5 text-center font-bold tabular-nums whitespace-nowrap",
                  compact ? "min-w-[34px] text-[10px]" : "min-w-[40px] text-[11px]"
                )}
              >
                {inCartQty}kg
              </span>
              <button
                type="button"
                onClick={handleIncrement}
                disabled={inCartQty >= listing.availableQuantityKg}
                aria-label="Increase quantity"
                className={cn(
                  "flex items-center justify-center transition hover:bg-orchard-800 active:scale-90 disabled:opacity-40",
                  compact ? "h-7 w-7" : "h-8 w-8"
                )}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
