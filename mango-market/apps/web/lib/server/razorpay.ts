import crypto from "node:crypto";
import { INITIAL_LISTINGS } from "@/lib/demo-data";
import { TREATMENT_LIQUIDS } from "@/lib/crop-care-data";

export type RazorpayPaymentMethod =
  | "upi"
  | "card"
  | "netbanking"
  | "wallet"
  | "bank_transfer"
  | "cod";

export type PaymentPlan = "full" | "advance_20";

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  configured: boolean;
  keyFormatInvalid: boolean;
  keyMode: "test" | "live" | null;
}

const RAZORPAY_KEY_ID_RE = /^rzp_(test|live)_[A-Za-z0-9]+$/;

export function getRazorpayConfig(): RazorpayConfig {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() ?? "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? "";

  const hasAnyKey = keyId.length > 0 || keySecret.length > 0;
  const match = RAZORPAY_KEY_ID_RE.exec(keyId);
  const keyIdValid = Boolean(match);
  const keySecretValid = keySecret.length >= 8 && !/\s/.test(keySecret);
  const configured = keyIdValid && keySecretValid;

  return {
    keyId: configured ? keyId : "",
    keySecret: configured ? keySecret : "",
    webhookSecret,
    configured,
    keyFormatInvalid: hasAnyKey && !configured,
    keyMode: match ? (match[1] as "test" | "live") : null,
  };
}

export function timingSafeHexEqual(expectedHex: string, actualHex: string): boolean {
  if (!expectedHex || !actualHex) return false;
  const a = Buffer.from(expectedHex, "utf8");
  const b = Buffer.from(actualHex, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyRazorpayPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string,
  keySecret: string
): boolean {
  if (!orderId || !paymentId || !signature || !keySecret) return false;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return timingSafeHexEqual(expected, signature);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signatureHeader: string,
  webhookSecret: string
): boolean {
  if (!rawBody || !signatureHeader || !webhookSecret) return false;
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  return timingSafeHexEqual(expected, signatureHeader);
}

export interface ServerCartLineInput {
  id: string;
  quantity: number;
  fallbackUnitPrice?: number;
}

export interface ComputedOrderPricing {
  mangoSubtotal: number;
  treatmentSubtotal: number;
  subtotal: number;
  mangoShipping: number;
  treatmentShipping: number;
  shipping: number;
  discount: number;
  fullTotalInr: number;
  payableNowInr: number;
  balanceDueInr: number;
  amountPaise: number;
}

/**
 * Computes authoritative totals on the server using catalog pricing so totals
 * cannot be tampered with in the browser. For custom seller-added demo listings
 * not present in the static seed catalog, strictly clamps unit prices to safe bounds.
 */
export function computeServerOrderPricing(input: {
  mangoes?: ServerCartLineInput[];
  treatments?: ServerCartLineInput[];
  promoCode?: string;
  paymentPlan?: PaymentPlan;
}): { ok: true; pricing: ComputedOrderPricing } | { ok: false; error: string } {
  const mangoes = Array.isArray(input.mangoes) ? input.mangoes : [];
  const treatments = Array.isArray(input.treatments) ? input.treatments : [];

  if (mangoes.length === 0 && treatments.length === 0) {
    return { ok: false, error: "Cart is empty. Add mangoes or treatment liquids first." };
  }
  if (mangoes.length > 40 || treatments.length > 40) {
    return { ok: false, error: "Too many distinct line items in a single order." };
  }

  let mangoSubtotal = 0;
  for (const line of mangoes) {
    const qty = Math.floor(Number(line.quantity));
    if (!line.id || !Number.isFinite(qty) || qty <= 0 || qty > 50000) {
      return { ok: false, error: "Invalid mango quantity in cart." };
    }
    const seed = INITIAL_LISTINGS.find((l) => l.id === line.id);
    const unitPrice = seed
      ? seed.pricePerKg
      : Number.isFinite(Number(line.fallbackUnitPrice))
      ? Math.min(Math.max(Math.round(Number(line.fallbackUnitPrice)), 20), 5000)
      : 0;
    if (unitPrice <= 0) {
      return { ok: false, error: `Unknown mango listing: ${line.id}` };
    }
    mangoSubtotal += unitPrice * qty;
  }

  let treatmentSubtotal = 0;
  for (const line of treatments) {
    const qty = Math.floor(Number(line.quantity));
    if (!line.id || !Number.isFinite(qty) || qty <= 0 || qty > 2000) {
      return { ok: false, error: "Invalid treatment liquid quantity in cart." };
    }
    const product = TREATMENT_LIQUIDS.find((p) => p.id === line.id);
    if (!product) {
      return { ok: false, error: `Unknown treatment liquid: ${line.id}` };
    }
    treatmentSubtotal += product.pricePerUnit * qty;
  }

  const subtotal = mangoSubtotal + treatmentSubtotal;
  const mangoShipping = mangoSubtotal === 0 || mangoSubtotal >= 10000 ? 0 : 350;
  const treatmentShipping = treatmentSubtotal === 0 || treatmentSubtotal >= 2500 ? 0 : 120;
  const shipping = mangoShipping + treatmentShipping;
  const promoValid = (input.promoCode ?? "").trim().toUpperCase() === "MANGO10";
  const discount = promoValid ? Math.round(subtotal * 0.1) : 0;
  const fullTotalInr = Math.max(0, subtotal + shipping - discount);

  if (fullTotalInr <= 0) {
    return { ok: false, error: "Calculated payable total must be greater than ₹0." };
  }
  if (fullTotalInr > 5000000) {
    return {
      ok: false,
      error: "Orders above ₹50,00,000 require a multi-ton B2B wholesale freight quote.",
    };
  }

  const paymentPlan: PaymentPlan = input.paymentPlan === "advance_20" ? "advance_20" : "full";
  const payableNowInr =
    paymentPlan === "advance_20" ? Math.max(1, Math.round(fullTotalInr * 0.2)) : fullTotalInr;
  const balanceDueInr = Math.max(0, fullTotalInr - payableNowInr);

  return {
    ok: true,
    pricing: {
      mangoSubtotal,
      treatmentSubtotal,
      subtotal,
      mangoShipping,
      treatmentShipping,
      shipping,
      discount,
      fullTotalInr,
      payableNowInr,
      balanceDueInr,
      amountPaise: payableNowInr * 100,
    },
  };
}

export function razorpayAuthHeader(keyId: string, keySecret: string): string {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`, "utf8").toString("base64")}`;
}

export async function createRazorpayOrderApi(params: {
  amountPaise: number;
  receipt: string;
  notes: Record<string, string>;
  config: RazorpayConfig;
}): Promise<{ id: string; amount: number; currency: string; receipt: string; status: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: razorpayAuthHeader(params.config.keyId, params.config.keySecret),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: params.amountPaise,
        currency: "INR",
        receipt: params.receipt.slice(0, 40),
        notes: params.notes,
      }),
      signal: controller.signal,
    });
    const data = (await res.json()) as {
      id?: string;
      amount?: number;
      currency?: string;
      receipt?: string;
      status?: string;
      error?: { description?: string; reason?: string };
    };
    if (!res.ok || !data.id) {
      throw new Error(data.error?.description || data.error?.reason || `Razorpay API error (${res.status})`);
    }
    return {
      id: data.id,
      amount: data.amount ?? params.amountPaise,
      currency: data.currency ?? "INR",
      receipt: data.receipt ?? params.receipt,
      status: data.status ?? "created",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function createRazorpayRefundApi(params: {
  paymentId: string;
  amountPaise?: number;
  notes: Record<string, string>;
  config: RazorpayConfig;
}): Promise<{ id: string; status: string; amount: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const body: Record<string, unknown> = { notes: params.notes };
    if (params.amountPaise && params.amountPaise > 0) {
      body.amount = params.amountPaise;
    }
    const res = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(params.paymentId)}/refund`,
      {
        method: "POST",
        headers: {
          Authorization: razorpayAuthHeader(params.config.keyId, params.config.keySecret),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      }
    );
    const data = (await res.json()) as {
      id?: string;
      status?: string;
      amount?: number;
      error?: { description?: string; reason?: string };
    };
    if (!res.ok || !data.id) {
      throw new Error(data.error?.description || data.error?.reason || `Razorpay refund error (${res.status})`);
    }
    return {
      id: data.id,
      status: data.status ?? "processed",
      amount: data.amount ?? params.amountPaise ?? 0,
    };
  } finally {
    clearTimeout(timer);
  }
}

// Lightweight in-memory webhook event ledger (safe for preview/single-instance runtime)
export interface RecordedPaymentEvent {
  eventId: string;
  event: string;
  orderId?: string;
  paymentId?: string;
  status: string;
  amountPaise?: number;
  receivedAt: string;
}

const recentPaymentEvents: RecordedPaymentEvent[] = [];

export function recordPaymentEvent(evt: RecordedPaymentEvent) {
  recentPaymentEvents.unshift(evt);
  if (recentPaymentEvents.length > 50) {
    recentPaymentEvents.length = 50;
  }
}

export function getRecentPaymentEvents(): RecordedPaymentEvent[] {
  return [...recentPaymentEvents];
}
