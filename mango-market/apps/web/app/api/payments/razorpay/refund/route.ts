import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  createRazorpayRefundApi,
  getRazorpayConfig,
  recordPaymentEvent,
} from "@/lib/server/razorpay";

export const runtime = "nodejs";

interface RefundBody {
  paymentId?: string;
  orderNumber?: string;
  amountInr?: number;
  reason?: string;
}

export async function POST(req: Request) {
  let body: RefundBody;
  try {
    body = (await req.json()) as RefundBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const paymentId = String(body.paymentId ?? "").trim();
  const orderNumber = String(body.orderNumber ?? "").trim().slice(0, 60);
  const reason = String(body.reason ?? "Customer cancelled before dispatch").trim().slice(0, 160);
  const amountInr = Number(body.amountInr ?? 0);

  if (!paymentId) {
    return NextResponse.json({ error: "Payment ID is required to initiate a refund." }, { status: 400 });
  }

  const amountPaise =
    Number.isFinite(amountInr) && amountInr > 0 ? Math.round(amountInr * 100) : undefined;
  const cfg = getRazorpayConfig();

  if (cfg.configured && !paymentId.startsWith("pay_test_")) {
    try {
      const refund = await createRazorpayRefundApi({
        paymentId,
        amountPaise,
        notes: {
          order_number: orderNumber,
          reason,
        },
        config: cfg,
      });

      recordPaymentEvent({
        eventId: `refund_${refund.id}`,
        event: "refund.processed",
        paymentId,
        status: refund.status,
        amountPaise: refund.amount,
        receivedAt: new Date().toISOString(),
      });

      return NextResponse.json({
        ok: true,
        mode: "razorpay_live",
        refundId: refund.id,
        status: refund.status,
        amountInr: Math.round((refund.amount || 0) / 100),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not process Razorpay refund.";
      return NextResponse.json({ error: msg }, { status: 502 });
    }
  }

  const sandboxRefundId = `rfnd_test_${crypto.randomBytes(5).toString("hex")}`;
  recordPaymentEvent({
    eventId: `sandbox_${sandboxRefundId}`,
    event: "refund.sandbox_initiated",
    paymentId,
    status: "processed_sandbox",
    amountPaise,
    receivedAt: new Date().toISOString(),
  });

  return NextResponse.json({
    ok: true,
    mode: "razorpay_sandbox_preview",
    refundId: sandboxRefundId,
    status: "processed_sandbox",
    amountInr: amountInr > 0 ? Math.round(amountInr) : 0,
    note: "Refund logged in Razorpay Sandbox Preview (5–7 business days settlement timeline).",
  });
}
