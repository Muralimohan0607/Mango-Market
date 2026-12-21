"use client";

import Link from "next/link";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";

export default function WishlistPage() {
  const { wishlist, listings, addToCart, toggleWishlist } = useStore();
  const savedListings = listings.filter((l) => wishlist.includes(l.id));

  function handleMoveAll() {
    savedListings.forEach((l) => {
      if (l.availableQuantityKg > 0 && l.status === "active") {
        addToCart(l.id, l.minOrderKg);
      }
    });
  }

  return (
    <div className="container-app py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-orchard-200/70 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-orchard-900">Saved Wishlist</h1>
          <p className="mt-1 text-sm text-orchard-900/65">
            {savedListings.length} mango lot(s) saved for comparison and quick reordering.
          </p>
        </div>

        {savedListings.length > 0 && (
          <button type="button" onClick={handleMoveAll} className="btn-mango">
            <ShoppingCart className="h-4 w-4" />
            Add All to Cart
          </button>
        )}
      </div>

      <div className="mt-7">
        {savedListings.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-6 w-6" />}
            title="Your wishlist is empty"
            description="Tap the heart icon on any mango lot to bookmark harvests and track them here."
            actionLabel="Explore Marketplace"
            actionHref="/marketplace"
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedListings.map((listing) => (
              <div key={listing.id} className="space-y-2">
                <ProductCard listing={listing} />
                <div className="flex justify-between px-1 text-xs">
                  <Link
                    href={`/listings/${listing.id}`}
                    className="font-semibold text-orchard-700 hover:underline"
                  >
                    Inspect details →
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(listing.id)}
                    className="inline-flex items-center gap-1 font-semibold text-red-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
