"use client";

import Link from "next/link";
import { Award, CheckCircle2, Heart, Leaf, MapPin, ShoppingCart, Star } from "lucide-react";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import type { MangoListing } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export function ProductCard({
  listing,
  layout = "grid",
}: {
  listing: MangoListing;
  layout?: "grid" | "list";
}) {
  const { sellers, wishlist, toggleWishlist, addToCart } = useStore();
  const { t, formatCurrency, formatNumber } = useI18n();
  const seller = sellers.find((s) => s.id === listing.sellerId);
  const saved = wishlist.includes(listing.id);
  const soldOut = listing.availableQuantityKg <= 0 || listing.status === "sold_out";
  const stockPct = Math.min(100, Math.round((listing.availableQuantityKg / listing.quantityKg) * 100));

  return (
    <article
      className={cn(
        "group card overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:border-orchard-300 hover:shadow-card",
        layout === "list" && "flex flex-col sm:flex-row"
      )}
    >
      {/* Image container */}
      <div
        className={cn(
          "relative overflow-hidden bg-orchard-50",
          layout === "list" ? "aspect-[4/3] sm:w-64 sm:shrink-0" : "aspect-[4/3]"
        )}
      >
        <Link href={`/listings/${listing.id}`} className="block h-full w-full">
          <img
            src={listing.images[0] ?? "/images/alphonso.jpg"}
            alt={listing.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Top badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge tone={listing.grade === "Export A+" ? "yellow" : "green"}>{listing.grade}</Badge>
          {listing.isOrganic && (
            <Badge tone="green" className="bg-orchard-700 text-white border-orchard-700">
              <Leaf className="h-3 w-3" />
              Organic
            </Badge>
          )}
          {listing.giTagged && (
            <Badge tone="yellow" className="bg-white/95 text-mango-800 border-mango-300">
              <Award className="h-3 w-3" />
              GI Tag
            </Badge>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(listing.id)}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition active:scale-90",
            saved
              ? "border-red-200 bg-white text-red-500"
              : "border-white/70 bg-white/85 text-orchard-900/70 hover:text-red-500"
          )}
        >
          <Heart className={cn("h-4 w-4", saved && "fill-current")} />
        </button>

        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-orchard-950/55 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-red-700">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-orchard-900/60">
          <span className="flex items-center gap-1 truncate font-medium">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-orchard-600" />
            {listing.district}, {listing.state}
          </span>
          <span className="flex shrink-0 items-center gap-1 font-semibold text-orchard-900">
            <Star className="h-3.5 w-3.5 fill-mango-400 text-mango-400" />
            {listing.rating > 0 ? listing.rating.toFixed(1) : "New"}
            <span className="font-normal text-orchard-900/50">({listing.reviewCount})</span>
          </span>
        </div>

        <Link href={`/listings/${listing.id}`} className="mt-2 block">
          <h3 className="line-clamp-2 font-display text-base font-bold leading-snug text-orchard-900 transition group-hover:text-orchard-700">
            {listing.title}
          </h3>
        </Link>

        {seller && (
          <Link
            href={`/sellers/${seller.id}`}
            className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-orchard-700 hover:underline"
          >
            <span className="truncate">{seller.farmOrBusiness}</span>
            {seller.verified && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-orchard-600" />}
          </Link>
        )}

        {layout === "list" && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-orchard-900/65">
            {listing.description}
          </p>
        )}

        {/* Stock bar */}
        <div className="mt-3.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-orchard-900/60">
              Min order: <strong className="text-orchard-900">{listing.minOrderKg} kg</strong>
            </span>
            <span className={cn("font-semibold", soldOut ? "text-red-600" : "text-orchard-700")}>
              {formatNumber(listing.availableQuantityKg)} kg {t.common.inStock}
            </span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-orchard-100">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                stockPct < 20 ? "bg-mango-500" : "bg-orchard-600"
              )}
              style={{ width: `${stockPct}%` }}
            />
          </div>
        </div>

        {/* Price + Action */}
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-xl font-extrabold text-orchard-900">
                {formatCurrency(listing.pricePerKg)}
              </span>
              <span className="text-xs font-medium text-orchard-900/55">/ kg</span>
              {listing.originalPricePerKg && (
                <span className="text-xs text-orchard-900/40 line-through">
                  {formatCurrency(listing.originalPricePerKg)}
                </span>
              )}
            </div>
            <p className="text-[10px] font-medium text-orchard-900/45">
              Farmer ask · Demo listing
            </p>
          </div>
          <button
            type="button"
            disabled={soldOut}
            onClick={() => addToCart(listing.id, listing.minOrderKg)}
            className="btn-primary px-3.5 py-2 text-xs"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {t.common.addToCart}
          </button>
        </div>
      </div>
    </article>
  );
}
