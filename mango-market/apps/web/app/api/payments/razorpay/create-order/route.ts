import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  computeServerOrderPricing,
  createRazorpayOrderApi,
  getRazorpayConfig,
  type PaymentPlan,
  type ServerCartLineInput,
} from "@/lib/server/razorpay";

export const runtime = "nodejs";

interface CreateOrderBody {
  mangoes?: ServerCartLineInput[];
  treatments?: ServerCartLineInput[];
  promoCode?: string;
  paymentPlan?: PaymentPlan;
  gstin?: string;
  customerEmail?: string;
  customerName?: string;
}

export async function POST(req: Request) {
  let body: CreateOrderBody;
  try {
    body = (await req.json()) as CreateOrderBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const gstin = (body.gstin ?? "").trim().toUpperCase();
  if (gstin && !/^[0-9A-Z]{15}$/.test(gstin)) {
    return NextResponse.json(
      { error: "GSTIN must be exactly 15 alphanumeric characters (or leave blank)." },
      { status: 400 }
    );
  }

  const computed = computeServerOrderPricing({
    mangoes: body.mangoes,
    treatments: body.treatments,
    promoCode: body.promoCode,
    paymentPlan: body.paymentPlan,
  });

  if (!computed.ok) {
    return NextResponse.json({ error: computed.error }, { status: 400 });
  }

  const { pricing } = computed;
  const receipt = `MM-${Date.now().toString(36).toUpperCase()}`;
  const cfg = getRazorpayConfig();

  // When Razorpay API keys are configured in Settings > Secrets, create a real Razorpay Order.
  if (cfg.configured) {
    try {
      const order = await createRazorpayOrderApi({
        amountPaise: pricing.amountPaise,
        receipt,
        notes: {
          platform: "Mango Market",
          payment_plan: body.paymentPlan === "advance_20" ? "advance_20" : "full",
          ...(gstin ? { gstin } : {}),
          ...(body.customerName ? { buyer: body.customerName.slice(0, 60) } : {}),
        },
        config: cfg,
      });

      return NextResponse.json({
        mode: "razorpay_live",
        keyId: cfg.keyId,
        orderId: order.id,
        currency: order.currency,
        amountPaise: order.amount,
        receipt: order.receipt,
        pricing,
      });
    } catch (err) {
      const rawMsg =
        err instanceof Error ? err.message : "Could not create Razorpay order right now.";
      const isAuthError = /authentication failed|unauthorized|\(401\)/i.test(rawMsg);
      return NextResponse.json(
        {
          error: isAuthError
            ? "Razorpay rejected your API keys. Check that RAZORPAY_KEY_ID (starts with rzp_test_ or rzp_live_) and RAZORPAY_KEY_SECRET match in Settings > Secrets, then retry."
            : rawMsg,
          code: isAuthError ? "RAZORPAY_AUTH_FAILED" : "RAZORPAY_ORDER_FAILED",
        },
        { status: isAuthError ? 401 : 502 }
      );
    }
  }

  // Sandbox preview mode (no valid keys configured yet): issue a server-signed sandbox order ID
  // so users can walk through the complete step-by-step Razorpay flow safely without charges.
  const sandboxOrderId = `order_test_${crypto.randomBytes(6).toString("hex")}`;
  return NextResponse.json({
    mode: "razorpay_sandbox_preview",
    keyId: null,
    orderId: sandboxOrderId,
    currency: "INR",
    amountPaise: pricing.amountPaise,
    receipt,
    pricing,
    notice: cfg.keyFormatInvalid
      ? "The saved RAZORPAY_KEY_ID does not match Razorpay's format (must start with rzp_test_ or rzp_live_). Running safely in Sandbox Preview — replace it with your real Razorpay Key ID & Secret in Settings > Secrets to enable live charges."
      : "Running in Razorpay Sandbox Preview. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings > Secrets to launch live Razorpay Checkout.",
  });
}
