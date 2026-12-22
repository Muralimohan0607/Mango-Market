"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Check,
  Gavel,
  Heart,
  Package,
  ShoppingBag,
  Wallet,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useAdvancedStore } from "@/lib/advanced-store";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { cn, formatDate, formatINR, ORDER_STATUS_META } from "@/lib/utils";

export default function BuyerDashboardPage() {
  const { orders, bids, wishlist, listings, priceAlerts, respondToBid } = useStore();
  const { bidEvents, addBidEvent } = useAdvancedStore();

  const totalSpend = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const activeOrders = orders.filter(
    (o) => !["delivered", "cancelled"].includes(o.status)
  );
  const savedItems = listings.filter((l) => wishlist.includes(l.id));

  return (
    <DashboardShell
      roleLabel="Buyer Workspace"
      title="Buyer Dashboard"
      subtitle="Track your purchases, negotiate bulk quotes, and watch target mango prices."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/tools#subscriptions"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <Package className="h-4 w-4 text-mango-300" />
            Weekly Box Plans
          </Link>
          <Link
            href="/wholesale"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <Gavel className="h-4 w-4 text-mango-300" />
            Wholesale Quotes
          </Link>
          <Link href="/marketplace" className="btn-primary text-xs">
            <ShoppingBag className="h-4 w-4" />
            Browse Fresh Lots
          </Link>
        </div>
      }
    >
      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Demo Spend"
          value={formatINR(totalSpend)}
          hint={`${orders.length} total order(s)`}
          icon={<Wallet className="h-5 w-5" />}
          tone="yellow"
        />
        <StatCard
          label="Active Shipments"
          value={activeOrders.length}
          hint="Pending to in-transit"
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          label="Open Bids / RFQs"
          value={bids.filter((b) => b.status === "pending" || b.status === "countered").length}
          hint={`${bids.filter((b) => b.status === "countered").length} awaiting your reply`}
          icon={<Gavel className="h-5 w-5" />}
        />
        <StatCard
          label="Saved & Alerts"
          value={wishlist.length}
          hint={`${priceAlerts.filter((a) => a.active).length} active price alerts`}
          icon={<Heart className="h-5 w-5" />}
        />
      </div>

      {/* Fresh Season Picks */}
      <section className="rounded-3xl border border-mango-200/80 bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-extrabold text-orchard-950">
              Fresh Mango Picks for You
            </h2>
            <p className="text-xs text-orchard-900/55">
              Top orchard lots available right now · tap any lot to inspect or order
            </p>
          </div>
          <Link href="/marketplace" className="text-xs font-bold text-mango-700 hover:underline">
            Explore all →
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {listings
            .filter((l) => l.status === "active")
            .slice(0, 4)
            .map((lot) => (
              <Link
                key={lot.id}
                href={`/listings/${lot.id}`}
                className="group overflow-hidden rounded-2xl border border-mango-100 bg-mango-50/35 transition duration-200 hover:-translate-y-0.5 hover:border-mango-400 hover:bg-white hover:shadow-soft"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={lot.images[0]}
                    alt={lot.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3">
                  <p className="truncate text-xs font-bold text-orchard-950">{lot.title}</p>
                  <p className="mt-0.5 text-[11px] text-orchard-900/55">
                    {lot.district}, {lot.state} · {lot.grade}
                  </p>
                  <p className="mt-1.5 font-display text-sm font-extrabold text-mango-700 tabular-nums">
                    {formatINR(lot.pricePerKg)}/kg
                  </p>
                </div>
              </Link>
            ))}
        </div>
      </section>

      {/* Recent Orders */}
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-mango-100 px-5 py-4">
          <h2 className="text-base font-bold text-orchard-900">Recent Orders</h2>
          <Link href="/orders" className="text-xs font-bold text-orchard-700 hover:underline">
            View all →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-orchard-50/70 text-[11px] font-bold uppercase tracking-wider text-orchard-800">
              <tr>
                <th className="px-5 py-3">Order #</th>
                <th className="px-5 py-3">Seller</th>
                <th className="px-5 py-3">Items</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-orchard-100">
              {orders.slice(0, 5).map((o) => {
                const meta = ORDER_STATUS_META[o.status];
                return (
                  <tr key={o.id} className="hover:bg-orchard-50/40">
                    <td className="px-5 py-3.5 font-bold text-orchard-900">{o.orderNumber}</td>
                    <td className="px-5 py-3.5 text-orchard-900/75">{o.sellerName}</td>
                    <td className="px-5 py-3.5 text-xs text-orchard-900/65">
                      {o.items.map((i) => `${i.quantityKg} kg ${i.variety}`).join(", ")}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                          meta.badgeClass
                        )}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-orchard-900">
                      {formatINR(o.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/orders/${o.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-orchard-700 hover:underline"
                      >
                        Track <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bids + Saved Quick Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="card p-5 xl:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-orchard-900">Your Bids & Counter-Offers</h2>
            <Badge tone="yellow">{bids.length} total</Badge>
          </div>
          <div className="mt-4 space-y-3">
            {bids.map((bid) => (
              <div
                key={bid.id}
                className="rounded-xl border border-orchard-100 bg-orchard-50/40 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/listings/${bid.listingId}`}
                      className="text-sm font-bold text-orchard-900 hover:underline"
                    >
                      {bid.listingTitle}
                    </Link>
                    <p className="text-xs text-orchard-900/60">
                      {bid.sellerName} · {bid.quantityKg} kg · Expires {formatDate(bid.expiresAt)}
                    </p>
                  </div>
                  <Badge
                    tone={
                      bid.status === "accepted"
                        ? "green"
                        : bid.status === "countered"
                        ? "yellow"
                        : bid.status === "rejected" || bid.status === "withdrawn"
                        ? "red"
                        : "blue"
                    }
                    className="capitalize"
                  >
                    {bid.status}
                  </Badge>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                  <span>Ask: <strong>{formatINR(bid.askingPricePerKg)}/kg</strong></span>
                  <span>Your offer: <strong>{formatINR(bid.offeredPricePerKg)}/kg</strong></span>
                  {bid.counterPricePerKg && (
                    <span className="rounded-md bg-mango-100 px-2 py-0.5 font-bold text-mango-800">
                      Counter: {formatINR(bid.counterPricePerKg)}/kg
                    </span>
                  )}
                </div>

                {(bid.status === "countered" || bid.status === "pending") && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {bid.status === "countered" && (
                      <button
                        type="button"
                        onClick={() => {
                          respondToBid(bid.id, "accepted");
                          addBidEvent({
                            bidId: bid.id,
                            actor: "You (Buyer)",
                            action: "accepted",
                            pricePerKg: bid.counterPricePerKg ?? bid.offeredPricePerKg,
                            quantityKg: bid.quantityKg,
                            note: "Accepted seller counteroffer.",
                          });
                        }}
                        className="btn-primary px-3 py-1.5 text-xs"
                      >
                        <Check className="h-3.5 w-3.5" /> Accept Counter
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        respondToBid(bid.id, "withdrawn");
                        addBidEvent({
                          bidId: bid.id,
                          actor: "You (Buyer)",
                          action: "withdrawn",
                          pricePerKg: bid.offeredPricePerKg,
                          quantityKg: bid.quantityKg,
                          note: "Bid withdrawn by buyer.",
                        });
                      }}
                      className="btn-secondary px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
                    >
                      <X className="h-3.5 w-3.5" /> Withdraw
                    </button>
                  </div>
                )}

                {bidEvents.filter((e) => e.bidId === bid.id).length > 0 && (
                  <div className="mt-3 border-t border-orchard-200/60 pt-2.5">
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-orchard-900/50">
                      Bid History
                    </p>
                    <div className="space-y-1">
                      {bidEvents
                        .filter((e) => e.bidId === bid.id)
                        .map((ev) => (
                          <p key={ev.id} className="text-[11px] text-orchard-900/70">
                            <strong className="capitalize text-orchard-900">{ev.action}</strong> by{" "}
                            {ev.actor} at {formatINR(ev.pricePerKg)}/kg — {ev.note}
                          </p>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5 xl:col-span-5">
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-orchard-900">Wishlist Shortcuts</h2>
              <Link href="/wishlist" className="text-xs font-bold text-orchard-700 hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {savedItems.slice(0, 3).map((item) => (
                <Link
                  key={item.id}
                  href={`/listings/${item.id}`}
                  className="flex items-center gap-3 rounded-xl border border-orchard-100 p-2.5 transition hover:border-orchard-300"
                >
                  <img
                    src={item.images[0]}
                    alt=""
                    className="h-12 w-14 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-orchard-900">{item.title}</p>
                    <p className="text-[11px] text-orchard-900/60">
                      {formatINR(item.pricePerKg)}/kg · {item.grade}
                    </p>
                  </div>
                </Link>
              ))}
              {savedItems.length === 0 && (
                <p className="text-xs text-orchard-900/55">No saved lots yet.</p>
              )}
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-base font-bold text-orchard-900">
                <Bell className="h-4 w-4 text-mango-600" />
                Active Price Alerts
              </h2>
              <Link
                href="/market-prices"
                className="text-xs font-bold text-orchard-700 hover:underline"
              >
                Manage
              </Link>
            </div>
            <div className="mt-3 space-y-2">
              {priceAlerts.filter((a) => a.active).slice(0, 3).map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-xl bg-orchard-50 px-3 py-2 text-xs"
                >
                  <span className="font-bold text-orchard-900">{a.variety} · {a.state}</span>
                  <span className="font-semibold text-orchard-700">
                    {a.direction} ₹{a.targetPricePerKg}/kg
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
