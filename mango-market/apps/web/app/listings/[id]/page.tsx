"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Gavel,
  Heart,
  Leaf,
  MapPin,
  Minus,
  Package,
  Plus,
  Plane,
  ShieldCheck,
  ShoppingCart,
  Star,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { cn, formatDate, formatINR } from "@/lib/utils";

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    listings,
    sellers,
    reviews,
    wishlist,
    toggleWishlist,
    addToCart,
    addReview,
    submitBid,
  } = useStore();

  const listing = listings.find((l) => l.id === params.id);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(listing?.minOrderKg ?? 10);
  const [bidOpen, setBidOpen] = useState(false);
  const [bidQty, setBidQty] = useState(Math.max(100, listing?.minOrderKg ?? 100));
  const [bidPrice, setBidPrice] = useState(
    listing ? Math.max(1, Math.round(listing.pricePerKg * 0.92)) : 100
  );
  const [bidNote, setBidNote] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  if (!listing) {
    return (
      <div className="container-app py-16">
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="Mango listing not found"
          description="This harvest lot may have been sold out or removed by the grower."
          actionLabel="Back to Marketplace"
          actionHref="/marketplace"
        />
      </div>
    );
  }

  const seller = sellers.find((s) => s.id === listing.sellerId);
  const listingReviews = reviews.filter((r) => r.listingId === listing.id);
  const related = listings
    .filter((l) => l.id !== listing.id && l.status === "active")
    .slice(0, 3);
  const saved = wishlist.includes(listing.id);
  const soldOut = listing.availableQuantityKg <= 0 || listing.status === "sold_out";
  const safeQty = Math.min(Math.max(qty, listing.minOrderKg), Math.max(listing.minOrderKg, listing.availableQuantityKg));

  function handleBuyNow() {
    if (addToCart(listing!.id, safeQty)) {
      router.push("/checkout");
    }
  }

  function handleBidSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (bidQty < listing!.minOrderKg || bidPrice <= 0) return;
    submitBid({
      listingId: listing!.id,
      quantityKg: bidQty,
      offeredPricePerKg: bidPrice,
      note: bidNote || "Bulk order quotation request.",
    });
    setBidNote("");
    setBidOpen(false);
  }

  function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    addReview({ listingId: listing!.id, rating: reviewRating, comment: reviewComment });
    setReviewComment("");
    setReviewRating(5);
  }

  return (
    <div className="container-app py-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-orchard-900/60">
        <Link href="/marketplace" className="inline-flex items-center gap-1 hover:text-orchard-800">
          <ArrowLeft className="h-3.5 w-3.5" />
          Marketplace
        </Link>
        <span>/</span>
        <span>{listing.variety}</span>
        <span>/</span>
        <span className="truncate text-orchard-900">{listing.title}</span>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Image gallery */}
        <div className="lg:col-span-6">
          <div className="card overflow-hidden p-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-orchard-50">
              <img
                src={listing.images[activeImage] ?? listing.images[0]}
                alt={listing.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                <Badge tone={listing.grade === "Export A+" ? "yellow" : "green"}>
                  {listing.grade}
                </Badge>
                {listing.giTagged && (
                  <Badge tone="yellow" className="bg-white/95">
                    <Award className="h-3 w-3" /> GI Tagged
                  </Badge>
                )}
                {listing.isOrganic && (
                  <Badge tone="green" className="bg-orchard-700 text-white border-orchard-700">
                    <Leaf className="h-3 w-3" /> Organic
                  </Badge>
                )}
                {listing.exportReady && (
                  <Badge tone="blue" className="bg-white/95">
                    <Plane className="h-3 w-3" /> Export Ready
                  </Badge>
                )}
              </div>
            </div>

            {listing.images.length > 1 && (
              <div className="mt-3 flex gap-2.5">
                {listing.images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={cn(
                      "h-16 w-20 overflow-hidden rounded-lg border-2 transition",
                      activeImage === i
                        ? "border-orchard-700"
                        : "border-transparent opacity-70 hover:opacity-100"
                    )}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quality Inspection Card */}
          <div className="card mt-6 p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-orchard-900">
                <ClipboardCheck className="h-5 w-5 text-orchard-600" />
                Quality Inspection Summary
              </h2>
              <Badge tone="yellow">Advisory · Demo</Badge>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-orchard-50 p-3">
                <p className="text-[11px] font-medium text-orchard-900/55">Brix Sweetness</p>
                <p className="mt-0.5 text-sm font-extrabold text-orchard-900">
                  {listing.inspection.brixLevel}
                </p>
              </div>
              <div className="rounded-xl bg-orchard-50 p-3">
                <p className="text-[11px] font-medium text-orchard-900/55">Avg Weight</p>
                <p className="mt-0.5 text-sm font-extrabold text-orchard-900">
                  {listing.inspection.avgWeightGrams}
                </p>
              </div>
              <div className="rounded-xl bg-mango-50 p-3">
                <p className="text-[11px] font-medium text-orchard-900/55">Ripeness</p>
                <p className="mt-0.5 text-xs font-extrabold text-mango-800">
                  {listing.inspection.ripeness}
                </p>
              </div>
              <div className="rounded-xl bg-orchard-50 p-3">
                <p className="text-[11px] font-medium text-orchard-900/55">Defect Rate</p>
                <p className="mt-0.5 text-sm font-extrabold text-orchard-900">
                  {listing.inspection.defectsPct}%
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-orchard-900/55">
              Inspected by {listing.inspection.inspectedBy} on{" "}
              {formatDate(listing.inspection.inspectedAt)}.
            </p>
          </div>
        </div>

        {/* Details & purchase panel */}
        <div className="lg:col-span-6">
          <div className="card p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-orchard-600">
                  <MapPin className="h-3.5 w-3.5" />
                  {listing.district}, {listing.state} · {listing.variety}
                </p>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-orchard-900 sm:text-3xl">
                  {listing.title}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => toggleWishlist(listing.id)}
                className={cn(
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition",
                  saved
                    ? "border-red-200 bg-red-50 text-red-500"
                    : "border-orchard-200 bg-white text-orchard-700 hover:border-red-200 hover:text-red-500"
                )}
                aria-label="Toggle wishlist"
              >
                <Heart className={cn("h-5 w-5", saved && "fill-current")} />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
              <span className="inline-flex items-center gap-1 font-bold text-orchard-900">
                <Star className="h-4 w-4 fill-mango-400 text-mango-400" />
                {listing.rating > 0 ? listing.rating.toFixed(1) : "New"}
                <span className="font-normal text-orchard-900/55">
                  ({listing.reviewCount} reviews)
                </span>
              </span>
              <span className="text-orchard-900/40">•</span>
              <span className="font-semibold text-orchard-700">
                {soldOut
                  ? "Out of stock"
                  : `${listing.availableQuantityKg.toLocaleString("en-IN")} kg available`}
              </span>
            </div>

            {/* Price box */}
            <div className="mt-5 rounded-2xl border border-mango-200 bg-mango-50/70 p-4">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-display text-4xl font-extrabold text-orchard-900">
                  {formatINR(listing.pricePerKg)}
                </span>
                <span className="text-sm font-semibold text-orchard-900/60">/ kg</span>
                {listing.originalPricePerKg && (
                  <span className="text-sm text-orchard-900/45 line-through">
                    {formatINR(listing.originalPricePerKg)}/kg
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-orchard-900/65">
                Farmer asking price · Min order {listing.minOrderKg} kg · Est. order total for{" "}
                {safeQty} kg: <strong className="text-orchard-900">{formatINR(safeQty * listing.pricePerKg)}</strong>
              </p>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-orchard-900/75">{listing.description}</p>

            {/* Specs */}
            <div className="mt-5 grid grid-cols-1 gap-3 border-y border-orchard-100 py-4 text-xs sm:grid-cols-2">
              <div className="flex items-center gap-2 text-orchard-900/75">
                <Package className="h-4 w-4 text-orchard-600" />
                <span>
                  <strong className="text-orchard-900">Packaging:</strong> {listing.packaging}
                </span>
              </div>
              <div className="flex items-center gap-2 text-orchard-900/75">
                <Calendar className="h-4 w-4 text-orchard-600" />
                <span>
                  <strong className="text-orchard-900">Harvested:</strong>{" "}
                  {formatDate(listing.harvestDate)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-orchard-900/75">
                <ShieldCheck className="h-4 w-4 text-orchard-600" />
                <span>
                  <strong className="text-orchard-900">Available until:</strong>{" "}
                  {formatDate(listing.availableUntil)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-orchard-900/75">
                <CheckCircle2 className="h-4 w-4 text-orchard-600" />
                <span>
                  <strong className="text-orchard-900">Batch size:</strong>{" "}
                  {listing.quantityKg.toLocaleString("en-IN")} kg
                </span>
              </div>
            </div>

            {/* Quantity selector */}
            <div className="mt-5">
              <label className="label">Quantity (kg)</label>
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center overflow-hidden rounded-xl border border-orchard-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(listing.minOrderKg, q - 5))}
                    className="flex h-10 w-10 items-center justify-center text-orchard-800 hover:bg-orchard-50"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    min={listing.minOrderKg}
                    max={listing.availableQuantityKg}
                    value={safeQty}
                    onChange={(e) => setQty(Number(e.target.value) || listing.minOrderKg)}
                    className="h-10 w-20 border-x border-orchard-100 text-center text-sm font-bold text-orchard-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setQty((q) => Math.min(listing.availableQuantityKg, q + 5))
                    }
                    className="flex h-10 w-10 items-center justify-center text-orchard-800 hover:bg-orchard-50"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <span className="text-xs text-orchard-900/55">
                  Min {listing.minOrderKg} kg · Max {listing.availableQuantityKg} kg
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={soldOut}
                onClick={() => addToCart(listing.id, safeQty)}
                className="btn-primary py-3"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>
              <button
                type="button"
                disabled={soldOut}
                onClick={handleBuyNow}
                className="btn-mango py-3"
              >
                Buy Now
              </button>
            </div>
            <button
              type="button"
              onClick={() => setBidOpen(true)}
              className="btn-secondary mt-3 w-full py-2.5"
            >
              <Gavel className="h-4 w-4 text-orchard-700" />
              Request Bulk Quote / Make a Bid
            </button>

            {/* Seller card */}
            {seller && (
              <Link
                href={`/sellers/${seller.id}`}
                className="mt-6 flex items-center gap-4 rounded-2xl border border-orchard-100 bg-orchard-50/60 p-4 transition hover:border-orchard-300"
              >
                <img
                  src={seller.image}
                  alt={seller.farmOrBusiness}
                  className="h-14 w-14 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-bold text-orchard-900">
                      {seller.farmOrBusiness}
                    </p>
                    {seller.verified && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-orchard-600" />
                    )}
                  </div>
                  <p className="text-xs text-orchard-900/60">
                    {seller.name} · {seller.regionLabel}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-orchard-700">
                    ★ {seller.rating} ({seller.reviewCount}) · Replies {seller.responseTime}
                  </p>
                </div>
                <span className="text-xs font-bold text-orchard-700">Profile →</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="text-2xl font-extrabold text-orchard-900">
            Buyer Reviews ({listingReviews.length})
          </h2>
          <div className="mt-5 space-y-4">
            {listingReviews.length === 0 ? (
              <div className="card p-6 text-sm text-orchard-900/60">
                No reviews for this lot yet. Be the first to share feedback.
              </div>
            ) : (
              listingReviews.map((r) => (
                <div key={r.id} className="card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-orchard-900">{r.reviewerName}</p>
                      <p className="text-xs text-orchard-900/55">
                        {r.reviewerRole} · {formatDate(r.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "h-4 w-4",
                            i < r.rating
                              ? "fill-mango-400 text-mango-400"
                              : "text-orchard-200"
                          )}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-orchard-900/75">{r.comment}</p>
                  {r.verifiedPurchase && (
                    <Badge tone="green" className="mt-3">
                      <CheckCircle2 className="h-3 w-3" /> Verified Purchase
                    </Badge>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <form onSubmit={handleReviewSubmit} className="card p-6">
            <h3 className="text-lg font-bold text-orchard-900">Write a Review</h3>
            <p className="mt-1 text-xs text-orchard-900/60">
              Reviews update the lot&apos;s average rating immediately in demo mode.
            </p>
            <div className="mt-4">
              <label className="label">Your Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReviewRating(n)}
                    className="rounded-lg p-1 hover:bg-mango-50"
                  >
                    <Star
                      className={cn(
                        "h-6 w-6 transition",
                        n <= reviewRating
                          ? "fill-mango-400 text-mango-400"
                          : "text-orchard-200"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <label className="label">Comment</label>
              <textarea
                rows={4}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share quality, ripeness, packaging, or delivery feedback..."
                className="input"
              />
            </div>
            <button type="submit" className="btn-primary mt-4 w-full">
              Post Review
            </button>
          </form>
        </div>
      </section>

      {/* Related lots */}
      <section className="mt-14">
        <h2 className="text-2xl font-extrabold text-orchard-900">More fresh lots</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((l) => (
            <ProductCard key={l.id} listing={l} />
          ))}
        </div>
      </section>

      {/* Bulk Bid Modal */}
      {bidOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-orchard-950/60 backdrop-blur-sm"
            onClick={() => setBidOpen(false)}
          />
          <div className="animate-fade-up relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-orchard-900">Request Bulk Quote / Bid</h3>
                <p className="mt-0.5 text-xs text-orchard-900/60">
                  Asking price: {formatINR(listing.pricePerKg)}/kg · {listing.variety}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBidOpen(false)}
                className="rounded-lg p-1 hover:bg-orchard-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleBidSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Quantity (kg)</label>
                  <input
                    type="number"
                    min={listing.minOrderKg}
                    required
                    value={bidQty}
                    onChange={(e) => setBidQty(Number(e.target.value))}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Offer Price (₹/kg)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={bidPrice}
                    onChange={(e) => setBidPrice(Number(e.target.value))}
                    className="input"
                  />
                </div>
              </div>
              <div className="rounded-xl bg-orchard-50 p-3 text-xs text-orchard-800">
                Estimated bid value:{" "}
                <strong className="text-orchard-900">{formatINR(bidQty * bidPrice)}</strong>{" "}
                ({Math.round((1 - bidPrice / listing.pricePerKg) * 100)}% vs ask)
              </div>
              <div>
                <label className="label">Delivery / Packaging Note</label>
                <textarea
                  rows={3}
                  value={bidNote}
                  onChange={(e) => setBidNote(e.target.value)}
                  placeholder="Preferred dispatch date, carton size, recurring requirement..."
                  className="input"
                />
              </div>
              <div className="flex gap-2.5">
                <button type="button" onClick={() => setBidOpen(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Send Bid
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
