"use client";

import { usePathname } from "next/navigation";
import { ChevronRight, ShoppingBag } from "lucide-react";
import { useStore } from "@/lib/store";
import { useQuickCommerce } from "@/lib/quick-commerce";
import { formatINR } from "@/lib/utils";

export function FloatingCartBar() {
  const pathname = usePathname();
  const { cart, treatmentCart, treatmentLiquids, listings } = useStore();
  const { openCartDrawer } = useQuickCommerce();

  const totalItems = cart.length + treatmentCart.length;

  // Hide on cart, checkout, or when empty
  if (
    totalItems === 0 ||
    pathname === "/cart" ||
    pathname === "/checkout" ||
    pathname === "/mobile"
  ) {
    return null;
  }

  const totalKg = cart.reduce((s, c) => s + c.quantityKg, 0);
  const totalBottles = treatmentCart.reduce((s, c) => s + c.quantity, 0);
  const subtotal =
    cart.reduce((sum, item) => {
      const listing = listings.find((l) => l.id === item.listingId);
      return sum + (listing ? listing.pricePerKg * item.quantityKg : 0);
    }, 0) +
    treatmentCart.reduce((sum, item) => {
      const prod = treatmentLiquids.find((p) => p.id === item.productId);
      return sum + (prod ? prod.pricePerUnit * item.quantity : 0);
    }, 0);

  const metaParts: string[] = [];
  if (totalKg > 0) metaParts.push(`${totalKg} kg`);
  if (totalBottles > 0) metaParts.push(`${totalBottles} liquid${totalBottles > 1 ? "s" : ""}`);

  return (
    <div className="fixed bottom-[4.5rem] left-3 right-3 z-40 md:bottom-5 md:left-auto md:right-5 md:w-[340px]">
      <button
        type="button"
        onClick={openCartDrawer}
        className="flex h-12 w-full items-center justify-between rounded-2xl bg-orchard-700 px-4 text-white shadow-card transition hover:bg-orchard-800 active:scale-[0.98]"
      >
        <div className="flex items-center gap-3 text-left">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
            <ShoppingBag className="h-4 w-4" />
          </div>
          <div className="leading-tight tabular-nums">
            <p className="text-[11px] font-medium text-orchard-100">
              {totalItems} {totalItems === 1 ? "item" : "items"} · {metaParts.join(" + ")}
            </p>
            <p className="font-display text-sm font-extrabold">
              {formatINR(subtotal)}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-extrabold">
          View Cart
          <ChevronRight className="h-4 w-4" />
        </span>
      </button>
    </div>
  );
}
