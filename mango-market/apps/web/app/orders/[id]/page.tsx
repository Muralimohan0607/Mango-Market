"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Package,
  Printer,
  RotateCcw,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  cn,
  formatDate,
  formatDateTime,
  formatINR,
  ORDER_FLOW_STEPS,
  ORDER_STATUS_META,
} from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { orders, disputes, cancelOrder, updateOrderStatus, raiseDispute, recordOrderRefund, pushToast } =
    useStore();
  const order = orders.find((o) => o.id === params.id);

  const [disputeOpen, setDisputeOpen] = useState(false);
  const [reason, setReason] = useState("Quality / damage issue");
  const [description, setDescription] = useState("");
  const [refunding, setRefunding] = useState(false);

  if (!order) {
    return (
      <div className="container-app py-16">
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="Order not found"
          description="We couldn't find this order in your demo history."
          actionLabel="Back to Orders"
          actionHref="/orders"
        />
      </div>
    );
  }

  const meta = ORDER_STATUS_META[order.status];
  const currentStep = meta.stepIndex;
  const orderDisputes = disputes.filter((d) => d.orderId === order.id);

  const nextStatusMap: Partial<Record<OrderStatus, OrderStatus>> = {
    pending: "confirmed",
    confirmed: "packed",
    packed: "dispatched",
    dispatched: "in_transit",
    in_transit: "delivered",
  };
  const nextStatus = nextStatusMap[order.status];

  function handleDispute(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim()) return;
    raiseDispute({ orderId: order!.id, reason, description });
    setDescription("");
    setDisputeOpen(false);
  }

  async function handleInitiateRefund() {
    if (!order?.razorpayPaymentId || refunding) return;
    setRefunding(true);
    try {
      const res = await fetch("/api/payments/razorpay/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId: order.razorpayPaymentId,
          orderNumber: order.orderNumber,
          amountInr: order.amountPaidNow ?? order.totalAmount,
          reason: "Order cancelled prior to dispatch",
        }),
      });
      const data = (await res.json()) as { refundId?: string; error?: string };
      if (!res.ok || !data.refundId) {
        pushToast({ title: data.error ?? "Refund could not be started", variant: "error" });
        return;
      }
      recordOrderRefund(order.id, data.refundId);
    } catch {
      pushToast({ title: "Network error initiating refund", variant: "error" });
    } finally {
      setRefunding(false);
    }
  }

  return (
    <div className="container-app py-8 sm:py-10">
      <Link
        href="/orders"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-orchard-700 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Orders
      </Link>

      <div className="flex flex-col justify-between gap-4 border-b border-orchard-200/70 pb-5 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-orchard-900 sm:text-3xl">
              {order.orderNumber}
            </h1>
            <span
              className={cn(
                "inline-flex rounded-full border px-3 py-0.5 text-xs font-bold",
                meta.badgeClass
              )}
            >
              {meta.label}
            </span>
          </div>
          <p className="mt-1 text-sm text-orchard-900/65">
            Ordered {formatDateTime(order.createdAt)} · Est. delivery{" "}
            <strong className="text-orchard-900">{formatDate(order.estimatedDelivery)}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {nextStatus && (
            <button
              type="button"
              onClick={() => updateOrderStatus(order.id, nextStatus)}
              className="btn-secondary text-xs"
            >
              Simulate Next Step → {ORDER_STATUS_META[nextStatus].label}
            </button>
          )}
          {order.status === "pending" && (
            <button
              type="button"
              onClick={() => cancelOrder(order.id)}
              className="btn-danger text-xs"
            >
              <XCircle className="h-4 w-4" />
              Cancel Order
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-secondary text-xs print:hidden"
          >
            <Printer className="h-4 w-4" />
            Print Receipt / Invoice
          </button>
          {order.status === "cancelled" &&
            order.paymentStatus === "refund_initiated" &&
            order.razorpayPaymentId && (
              <button
                type="button"
                disabled={refunding}
                onClick={() => void handleInitiateRefund()}
                className="btn-mango text-xs print:hidden"
              >
                <RotateCcw className="h-4 w-4" />
                {refunding ? "Processing Refund…" : "Process Razorpay Refund"}
              </button>
            )}
          {order.status !== "cancelled" && (
            <button
              type="button"
              onClick={() => setDisputeOpen(true)}
              className="btn-secondary text-xs print:hidden"
            >
              <AlertTriangle className="h-4 w-4 text-mango-600" />
              Report Issue
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      {order.status !== "cancelled" && (
        <div className="card mt-6 p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-orchard-900">
              <Truck className="h-5 w-5 text-orchard-600" />
              Shipment Progress
            </h2>
            <span className="rounded-full bg-mango-100 px-2.5 py-0.5 text-[11px] font-bold text-mango-800">
              Manual Milestones · No Simulated Live GPS
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
            {ORDER_FLOW_STEPS.map((step, idx) => {
              const done = currentStep >= idx;
              const active = currentStep === idx;
              return (
                <div
                  key={step.status}
                  className={cn(
                    "rounded-xl border p-3 text-center transition",
                    done
                      ? "border-orchard-300 bg-orchard-50"
                      : "border-orchard-100 bg-slate-50/70 opacity-60",
                    active && "ring-2 ring-mango-400"
                  )}
                >
                  <div
                    className={cn(
                      "mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold",
                      done ? "bg-orchard-700 text-white" : "bg-orchard-100 text-orchard-700"
                    )}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                  </div>
                  <p className="mt-2 text-xs font-bold text-orchard-900">{step.label}</p>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-orchard-900/60">
            Carrier: <strong className="text-orchard-900">{order.carrierName}</strong> ·{" "}
            {order.trackingNote}
          </p>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Timeline */}
        <div className="card p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-orchard-900">Tracking Event Timeline</h2>
          <div className="mt-5 space-y-5 border-l-2 border-orchard-200 pl-5">
            {[...order.events].reverse().map((ev, i) => (
              <div key={ev.id} className="relative">
                <span
                  className={cn(
                    "absolute -left-[27px] top-1 flex h-3.5 w-3.5 rounded-full border-2 border-white",
                    i === 0 ? "bg-mango-500 ring-4 ring-mango-100" : "bg-orchard-600"
                  )}
                />
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-bold text-orchard-900">{ev.title}</p>
                  <span className="text-[11px] font-medium text-orchard-900/50">
                    {formatDateTime(ev.timestamp)}
                  </span>
                </div>
                <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-orchard-700">
                  <MapPin className="h-3.5 w-3.5" />
                  {ev.location}
                </p>
                <p className="mt-1 text-xs text-orchard-900/65">{ev.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Summary & address */}
        <div className="space-y-6 lg:col-span-5">
          <div className="card p-6">
            <h2 className="text-lg font-bold text-orchard-900">Items & Payment</h2>
            <div className="mt-4 space-y-3 divide-y divide-orchard-100">
              {order.items.map((item) => (
                <div key={item.listingId} className="flex items-center gap-3 pt-3 first:pt-0">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-14 w-16 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={item.unitLabel ? "/crop-care#liquids" : `/listings/${item.listingId}`}
                      title={item.title}
                      className="block truncate text-sm font-bold text-orchard-900 hover:underline"
                    >
                      {item.title}
                    </Link>
                    <p className="truncate text-xs text-orchard-900/60 tabular-nums">
                      {item.quantityKg} {item.unitLabel ? `${item.unitLabel}(s)` : "kg"} ×{" "}
                      {formatINR(item.unitPrice)} · {item.unitLabel ? "Crop Care" : item.grade}
                    </p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap text-sm font-bold text-orchard-900 tabular-nums">
                    {formatINR(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-orchard-100 pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-orchard-900/65">Subtotal</span>
                <span className="font-semibold">{formatINR(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-orchard-900/65">Shipping</span>
                <span className="font-semibold">
                  {order.shippingFee === 0 ? "Free" : formatINR(order.shippingFee)}
                </span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-orchard-700">
                  <span>Discount</span>
                  <span className="font-semibold">−{formatINR(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 text-base font-extrabold text-orchard-900">
                <span>Total</span>
                <span>{formatINR(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="card p-6 text-sm">
            <h3 className="font-bold text-orchard-900">Delivery & Seller</h3>
            <p className="mt-2 text-xs text-orchard-900/70">
              <strong className="text-orchard-900">Deliver to:</strong> {order.shippingAddress}
            </p>
            <p className="mt-2 text-xs text-orchard-900/70">
              <strong className="text-orchard-900">Seller:</strong> {order.sellerName}
            </p>
            <p className="mt-2 text-xs text-orchard-900/70">
              <strong className="text-orchard-900">Payment:</strong> {order.paymentMethod} (
              {order.paymentStatus.replace(/_/g, " ")})
            </p>
            {order.escrowStatus && (
              <p className="mt-1.5 text-xs text-orchard-900/70">
                <strong className="text-orchard-900">Escrow Status:</strong>{" "}
                <span className="capitalize font-semibold text-orchard-800">
                  {order.escrowStatus}
                </span>
              </p>
            )}
            {order.paymentPlan === "advance_20" && (
              <p className="mt-1.5 text-xs text-orchard-900/70 tabular-nums">
                <strong className="text-orchard-900">Advance Paid:</strong>{" "}
                {formatINR(order.amountPaidNow ?? 0)} · Balance due:{" "}
                {formatINR(order.balanceDue ?? 0)}
              </p>
            )}
            {order.gstin && (
              <p className="mt-1.5 text-xs text-orchard-900/70">
                <strong className="text-orchard-900">Buyer GSTIN:</strong>{" "}
                <span className="font-mono">{order.gstin}</span>
              </p>
            )}
            {order.bankReference && (
              <p className="mt-1.5 text-xs text-orchard-900/70">
                <strong className="text-orchard-900">Bank UTR:</strong>{" "}
                <span className="font-mono">{order.bankReference}</span>
              </p>
            )}
            {order.razorpayOrderId && (
              <p className="mt-1.5 text-xs text-orchard-900/70">
                <strong className="text-orchard-900">Razorpay Order:</strong>{" "}
                <span className="font-mono">{order.razorpayOrderId}</span>
              </p>
            )}
            {order.razorpayPaymentId && (
              <p className="mt-1.5 text-xs text-orchard-900/70">
                <strong className="text-orchard-900">Payment Ref:</strong>{" "}
                <span className="font-mono">{order.razorpayPaymentId}</span>
              </p>
            )}
            {order.razorpayRefundId && (
              <p className="mt-1.5 text-xs text-orchard-900/70">
                <strong className="text-orchard-900">Refund Ref:</strong>{" "}
                <span className="font-mono">{order.razorpayRefundId}</span>
              </p>
            )}
          </div>

          {orderDisputes.length > 0 && (
            <div className="card border-mango-300 bg-mango-50/70 p-5">
              <h3 className="text-sm font-bold text-mango-900">Reported Issues</h3>
              {orderDisputes.map((d) => (
                <div key={d.id} className="mt-2 text-xs text-mango-900/80">
                  <p className="font-bold">
                    {d.reason} · <span className="uppercase">{d.status}</span>
                  </p>
                  <p className="mt-0.5">{d.description}</p>
                  {d.resolution && (
                    <p className="mt-1 font-semibold text-orchard-800">
                      Resolution: {d.resolution}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Dispute modal */}
      {disputeOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-orchard-950/60 backdrop-blur-sm"
            onClick={() => setDisputeOpen(false)}
          />
          <div className="animate-fade-up relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <h3 className="text-lg font-extrabold text-orchard-900">Raise Order Dispute</h3>
              <button
                type="button"
                onClick={() => setDisputeOpen(false)}
                className="rounded-lg p-1 hover:bg-orchard-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleDispute} className="mt-4 space-y-4">
              <div>
                <label className="label">Reason</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="input"
                >
                  <option>Quality / damage issue</option>
                  <option>Short weight / missing crates</option>
                  <option>Late delivery</option>
                  <option>Minor ripeness variance</option>
                  <option>Packaging issue</option>
                </select>
              </div>
              <div>
                <label className="label">Details</label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the issue so admin moderation can review it..."
                  className="input"
                />
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setDisputeOpen(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Submit Dispute
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
