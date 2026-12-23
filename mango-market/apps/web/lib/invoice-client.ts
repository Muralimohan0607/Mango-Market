import type { Order } from "./types";

export interface BillDeliveryResponse {
  ok: boolean;
  mode: "live" | "partial" | "failed" | "preview";
  phone: string;
  pdfToken: string;
  pdfUrl: string;
  filename: string;
  messagePreview: string;
  whatsappShareUrl: string;
  smsShareUrl: string;
  channels: {
    sms?: {
      status: "sent" | "preview_ready" | "failed";
      provider: string;
      detail: string;
    };
    whatsapp?: {
      status: "sent" | "preview_ready" | "failed";
      provider: string;
      detail: string;
    };
  };
  notice?: string;
  error?: string;
}

export function extractPhoneFromOrder(order: Order): string {
  if (order.billPhone) return order.billPhone;
  const match = order.shippingAddress.match(/(\+?\d[\d\s-]{8,14}\d)/);
  return match ? match[1].replace(/[\s-]/g, "") : "";
}

export function isSafeShareUrl(url: string | undefined, kind: "whatsapp" | "sms"): boolean {
  if (!url) return false;
  if (kind === "whatsapp") return url.startsWith("https://wa.me/");
  return url.startsWith("sms:");
}

export function buildOrderPdfPayload(order: Order, buyerPhone?: string) {
  return {
    orderNumber: order.orderNumber,
    createdAt: order.createdAt,
    buyerName: order.buyerName,
    buyerEmail: order.buyerEmail,
    buyerPhone: buyerPhone || extractPhoneFromOrder(order),
    sellerName: order.sellerName,
    shippingAddress: order.shippingAddress,
    gstin: order.gstin,
    items: order.items.map((item) => ({
      title: item.title,
      variety: item.variety,
      grade: item.grade,
      quantityKg: item.quantityKg,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
      unitLabel: item.unitLabel,
    })),
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    discount: order.discount,
    totalAmount: order.totalAmount,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    paymentPlan: order.paymentPlan,
    amountPaidNow: order.amountPaidNow,
    balanceDue: order.balanceDue,
    escrowStatus: order.escrowStatus,
    razorpayOrderId: order.razorpayOrderId,
    razorpayPaymentId: order.razorpayPaymentId,
    razorpayRefundId: order.razorpayRefundId,
    bankReference: order.bankReference,
  };
}

export async function downloadOrderPdfBill(order: Order, buyerPhone?: string): Promise<void> {
  const res = await fetch("/api/orders/invoice-pdf", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(buildOrderPdfPayload(order, buyerPhone)),
  });
  if (!res.ok) {
    let message = "Could not generate PDF invoice.";
    try {
      const err = (await res.json()) as { error?: string };
      if (err.error) message = err.error;
    } catch {
      // ignore non-JSON error
    }
    throw new Error(message);
  }
  const blob = await res.blob();
  const safeName = `Invoice-${order.orderNumber.replace(/[^a-zA-Z0-9_-]/g, "-")}.pdf`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export async function sendOrderBillNotifications(
  order: Order,
  phone: string,
  channels: ("sms" | "whatsapp")[] = ["sms", "whatsapp"]
): Promise<BillDeliveryResponse> {
  const res = await fetch("/api/notifications/send-bill", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      phone,
      channels,
      order: buildOrderPdfPayload(order, phone),
    }),
  });
  const data = (await res.json()) as BillDeliveryResponse;
  if (!res.ok || !data.ok) {
    throw new Error(data.error || "Could not prepare SMS / WhatsApp bill notification.");
  }
  return data;
}
