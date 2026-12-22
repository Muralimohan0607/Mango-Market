"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Home } from "lucide-react";
import { cn } from "@/lib/utils";

const ROUTE_LABELS: Record<string, string> = {
  "/marketplace": "Marketplace",
  "/market-prices": "Mandi Rates",
  "/compare": "Compare Prices",
  "/ai-studio": "AI Studio",
  "/mobile": "Mobile App",
  "/cart": "Shopping Cart",
  "/checkout": "Checkout",
  "/orders": "Orders & Tracking",
  "/wishlist": "Saved Wishlist",
  "/notifications": "Notifications",
  "/profile": "Profile & Settings",
  "/auth": "Sign In / Register",
  "/logistics": "Logistics & Cold Storage",
  "/exports": "Exports & Certificates",
  "/messages": "Messages",
  "/sellers": "Verified Orchards & Sellers",
  "/dashboard/buyer": "Buyer Dashboard",
  "/dashboard/farmer": "Farmer Console",
  "/dashboard/seller": "Seller Hub",
  "/dashboard/admin": "Admin Panel",
};

function resolveRouteLabel(pathname: string): string {
  if (ROUTE_LABELS[pathname]) return ROUTE_LABELS[pathname];
  if (pathname.startsWith("/orders/")) return "Order Details";
  if (pathname.startsWith("/listings/")) return "Listing Details";
  if (pathname.startsWith("/sellers/")) return "Seller Profile";
  const last = pathname.split("/").filter(Boolean).pop() ?? "";
  return last
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function BackButton({
  fallbackHref = "/",
  label = "Back",
  className,
}: {
  fallbackHref?: string;
  label?: string;
  className?: string;
}) {
  const router = useRouter();

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xl border border-mango-200 bg-white px-3 py-1.5 text-xs font-bold text-orchard-900 shadow-sm transition duration-200 hover:border-mango-400 hover:bg-mango-50 active:scale-95 whitespace-nowrap shrink-0",
        className
      )}
    >
      <ArrowLeft className="h-3.5 w-3.5 text-mango-700" />
      {label}
    </button>
  );
}

/**
 * Renders a compact, non-sticky Back bar on every sub-route (hidden on "/").
 */
export function PageBackBar() {
  const pathname = usePathname();

  if (!pathname || pathname === "/") {
    return null;
  }

  const label = resolveRouteLabel(pathname);

  return (
    <div className="border-b border-mango-200/50 bg-[#fffaf0]/80">
      <div className="container-app flex items-center justify-between gap-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <BackButton fallbackHref="/" />
          <span aria-hidden="true" className="text-mango-300">
            /
          </span>
          <span className="truncate text-xs font-semibold text-orchard-900/75">
            {label}
          </span>
        </div>

        <Link
          href="/"
          className="hidden items-center gap-1 text-xs font-semibold text-orchard-800/75 transition hover:text-mango-700 sm:inline-flex whitespace-nowrap shrink-0"
        >
          <Home className="h-3.5 w-3.5" />
          Home
        </Link>
      </div>
    </div>
  );
}
