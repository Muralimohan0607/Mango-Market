"use client";

import Link from "next/link";
import {
  CheckCircle2,
  IndianRupee,
  Package,
  Store,
  Truck,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useStore } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { cn, formatINR, ORDER_STATUS_META } from "@/lib/utils";

const DEMO_REVENUE_SERIES = [
  { day: "Mon", revenue: 18500 },
  { day: "Tue", revenue: 26400 },
  { day: "Wed", revenue: 21800 },
  { day: "Thu", revenue: 34200 },
  { day: "Fri", revenue: 41600 },
  { day: "Sat", revenue: 38900 },
  { day: "Sun", revenue: 47200 },
];

const NEXT_STEP: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  pending: { status: "confirmed", label: "Confirm" },
  confirmed: { status: "packed", label: "Mark Packed" },
  packed: { status: "dispatched", label: "Dispatch" },
  dispatched: { status: "in_transit", label: "In Transit" },
  in_transit: { status: "delivered", label: "Mark Delivered" },
};

export default function SellerDashboardPage() {
  const { orders, listings, bids, updateOrderStatus, respondToBid } = useStore();

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((s, o) => s + o.totalAmount, 0);
  const openOrders = orders.filter(
    (o) => !["delivered", "cancelled"].includes(o.status)
  );
  const activeLots = listings.filter((l) => l.status === "active");

  return (
    <DashboardShell
      roleLabel="Seller & Wholesaler Hub"
      title="Seller Dashboard"
      subtitle="Manage fulfilment queues, dispatch shipments, and respond to wholesale quotes."
      actions={
        <Link href="/dashboard/farmer" className="btn-primary text-xs">
          <Store className="h-4 w-4" />
          Add / Edit Harvest Lots
        </Link>
      }
    >
      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Gross Order Value"
          value={formatINR(totalRevenue)}
          hint="Across demo orders"
          icon={<IndianRupee className="h-5 w-5" />}
          tone="yellow"
        />
        <StatCard
          label="Orders To Fulfil"
          value={openOrders.length}
          hint="Confirm, pack & dispatch"
          icon={<Truck className="h-5 w-5" />}
        />
        <StatCard
          label="Live Marketplace Lots"
          value={activeLots.length}
          hint="Ready for checkout"
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          label="Active Quotes / Bids"
          value={bids.filter((b) => b.status === "pending" || b.status === "countered").length}
          hint="Wholesale negotiation queue"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
      </div>

      {/* Revenue Chart */}
      <section className="card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-orchard-900">Weekly Dispatch Volume (INR)</h2>
            <p className="text-xs text-orchard-900/55">Illustrative demo trend data</p>
          </div>
          <Badge tone="yellow">Demo Analytics</Badge>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={DEMO_REVENUE_SERIES} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="orchardGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#176b43" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#176b43" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2ece6" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#165034" }} />
              <YAxis tick={{ fontSize: 11, fill: "#165034" }} />
              <Tooltip
                formatter={(v) => [formatINR(Number(v)), "Volume"]}
                contentStyle={{ borderRadius: 12, border: "1px solid #d1fae5", fontSize: 12 }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#176b43"
                strokeWidth={2.5}
                fill="url(#orchardGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Order Fulfilment Table */}
      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-orchard-100 px-5 py-4">
          <h2 className="text-base font-bold text-orchard-900">Incoming Orders Queue</h2>
          <Link href="/orders" className="text-xs font-bold text-orchard-700 hover:underline">
            Full tracking list →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-orchard-50/70 text-[11px] font-bold uppercase tracking-wider text-orchard-800">
              <tr>
                <th className="px-5 py-3">Order #</th>
                <th className="px-5 py-3">Buyer</th>
                <th className="px-5 py-3">Lots</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Workflow Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orchard-100">
              {orders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                const next = NEXT_STEP[order.status];
                return (
                  <tr key={order.id} className="hover:bg-orchard-50/40">
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/orders/${order.id}`}
                        className="font-bold text-orchard-900 hover:underline"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-orchard-900/75">{order.buyerName}</td>
                    <td className="px-5 py-3.5 text-xs text-orchard-900/65">
                      {order.items.map((i) => `${i.quantityKg} kg ${i.variety}`).join(", ")}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-orchard-900">
                      {formatINR(order.totalAmount)}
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
                    <td className="px-5 py-3.5 text-right">
                      {next ? (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, next.status)}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          {next.label}
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-orchard-900/45">Completed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bids Negotiation Desk */}
      <section className="card p-5">
        <h2 className="text-base font-bold text-orchard-900">Wholesale Quotes & Bids</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {bids.map((b) => (
            <div key={b.id} className="rounded-xl border border-orchard-100 bg-orchard-50/40 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-orchard-900">{b.listingTitle}</p>
                  <p className="text-xs text-orchard-900/60">
                    Buyer: {b.buyerName} · {b.quantityKg} kg @ {formatINR(b.offeredPricePerKg)}/kg
                  </p>
                </div>
                <Badge
                  tone={b.status === "accepted" ? "green" : b.status === "countered" ? "yellow" : "blue"}
                  className="capitalize"
                >
                  {b.status}
                </Badge>
              </div>
              {b.status === "pending" && (
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => respondToBid(b.id, "accepted")}
                    className="btn-primary px-3 py-1.5 text-xs"
                  >
                    Accept Quote
                  </button>
                  <button
                    type="button"
                    onClick={() => respondToBid(b.id, "rejected")}
                    className="btn-danger px-3 py-1.5 text-xs"
                  >
                    Decline
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </DashboardShell>
  );
}
