import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  getRazorpayConfig,
  recordPaymentEvent,
  verifyRazorpayPaymentSignature,
} from "@/lib/server/razorpay";

export const runtime = "nodejs";

interface VerifyBody {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  sandbox?: boolean;
  paymentMethod?: string;
}

export async function POST(req: Request) {
  let body: VerifyBody;
  try {
    body = (await req.json()) as VerifyBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const orderId = String(body.razorpay_order_id ?? "").trim();
  const paymentId = String(body.razorpay_payment_id ?? "").trim();
  const signature = String(body.razorpay_signature ?? "").trim();

  if (!orderId) {
    return NextResponse.json({ error: "Missing Razorpay order ID." }, { status: 400 });
  }

  const cfg = getRazorpayConfig();

  // Live / Razorpay Test-Key verification (HMAC-SHA256 with timing-safe comparison)
  if (cfg.configured) {
    if (!paymentId || !signature) {
      return NextResponse.json(
        { error: "Missing Razorpay payment ID or signature for verification." },
        { status: 400 }
      );
    }

    const valid = verifyRazorpayPaymentSignature(orderId, paymentId, signature, cfg.keySecret);
    if (!valid) {
      return NextResponse.json(
        { verified: false, error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    recordPaymentEvent({
      eventId: `verify_${paymentId}`,
      event: "payment.verified",
      orderId,
      paymentId,
      status: "captured",
      receivedAt: new Date().toISOString(),
    });

    return NextResponse.json({
      verified: true,
      mode: "razorpay_live",
      orderId,
      paymentId,
      status: "captured",
      verifiedAt: new Date().toISOString(),
    });
  }

  // Sandbox preview confirmation when Razorpay API keys are not set yet
  if (!orderId.startsWith("order_test_")) {
    return NextResponse.json(
      {
        verified: false,
        error: "Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings > Secrets to verify live orders.",
      },
      { status: 503 }
    );
  }

  const sandboxPaymentId = paymentId || `pay_test_${crypto.randomBytes(6).toString("hex")}`;
  recordPaymentEvent({
    eventId: `sandbox_${sandboxPaymentId}`,
    event: "payment.sandbox_captured",
    orderId,
    paymentId: sandboxPaymentId,
    status: "captured_sandbox",
    receivedAt: new Date().toISOString(),
  });

  return NextResponse.json({
    verified: true,
    mode: "razorpay_sandbox_preview",
    orderId,
    paymentId: sandboxPaymentId,
    status: "captured_sandbox",
    verifiedAt: new Date().toISOString(),
  });
}
