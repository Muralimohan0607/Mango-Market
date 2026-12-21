"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Package, Search, Truck } from "lucide-react";
import { useStore } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn, formatDate, formatINR, ORDER_STATUS_META } from "@/lib/utils";

const STATUS_TABS: { value: "all" | OrderStatus; label: string }[] = [
  { value: "all", label: "All Orders" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "in_transit", label: "In Transit" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export default function OrdersPage() {
  const { orders } = useStore();
  const [tab, setTab] = useState<"all" | OrderStatus>("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return orders.filter((o) => {
      if (tab !== "all" && o.status !== tab) return false;
      if (query) {
        const hay = `${o.orderNumber} ${o.sellerName} ${o.items.map((i) => i.title).join(" ")}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [orders, tab, q]);

  return (
    <div className="container-app py-8 sm:py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-orchard-200/70 pb-6 md:flex-row md:items-end">
        <div>
          <span className="inline-flex rounded-full bg-orchard-100 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-orchard-800">
            Fulfilment & Shipment Timeline
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-orchard-900">Orders & Tracking</h1>
          <p className="mt-1 text-sm text-orchard-900/65">
            Track manual milestone updates from orchard confirmation to proof of delivery.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orchard-600/70" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Order #, seller, variety..."
            className="input pl-9"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
        {STATUS_TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTab(t.value)}
            className={cn(
              "shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition",
              tab === t.value
                ? "border-orchard-700 bg-orchard-700 text-white"
                : "border-orchard-200 bg-white text-orchard-800 hover:bg-orchard-50"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Package className="h-6 w-6" />}
            title="No orders found"
            description="Orders placed from checkout or matching this filter will appear here."
            actionLabel="Browse Mangoes"
            actionHref="/marketplace"
          />
        ) : (
          filtered.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            return (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="card block p-5 transition hover:-translate-y-0.5 hover:border-orchard-300 hover:shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-orchard-100 pb-3.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-display text-sm font-extrabold text-orchard-900">
                      {order.orderNumber}
                    </span>
                    <span
                      className={cn(
                        "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                        meta.badgeClass
                      )}
                    >
                      {meta.label}
                    </span>
                    <span className="text-xs text-orchard-900/55">
                      Placed {formatDate(order.createdAt)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-display text-lg font-extrabold text-orchard-900">
                      {formatINR(order.totalAmount)}
                    </span>
                    <span className="ml-2 text-xs text-orchard-900/50">{order.paymentMethod}</span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={order.items[0]?.image ?? "/images/alphonso.jpg"}
                      alt=""
                      className="h-16 w-20 rounded-xl object-cover"
                    />
                    <div>
                      <p className="font-bold text-orchard-900">{order.sellerName}</p>
                      <p className="text-xs text-orchard-900/65">
                        {order.items
                          .map((i) => `${i.quantityKg} kg ${i.variety}`)
                          .join(" · ")}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-orchard-700">
                        <Truck className="h-3.5 w-3.5" />
                        {order.events[order.events.length - 1]?.title} —{" "}
                        {order.events[order.events.length - 1]?.location}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-orchard-700">
                    Track shipment <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
