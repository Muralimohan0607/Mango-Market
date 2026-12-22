import { NextResponse } from "next/server";
import {
  getRazorpayConfig,
  recordPaymentEvent,
  verifyRazorpayWebhookSignature,
} from "@/lib/server/razorpay";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const cfg = getRazorpayConfig();
  if (!cfg.webhookSecret) {
    return NextResponse.json(
      { error: "RAZORPAY_WEBHOOK_SECRET is not configured on the server." },
      { status: 503 }
    );
  }

  const signature = req.headers.get("x-razorpay-signature")?.trim() ?? "";
  if (!signature) {
    return NextResponse.json({ error: "Missing x-razorpay-signature header." }, { status: 400 });
  }

  const rawBody = await req.text();
  if (!verifyRazorpayWebhookSignature(rawBody, signature, cfg.webhookSecret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            status?: string;
            amount?: number;
          };
        };
        refund?: {
          entity?: {
            id?: string;
            payment_id?: string;
            status?: string;
            amount?: number;
          };
        };
      };
    };

    const eventName = payload.event ?? "unknown";
    const payment = payload.payload?.payment?.entity;
    const refund = payload.payload?.refund?.entity;

    recordPaymentEvent({
      eventId: `${eventName}_${payment?.id ?? refund?.id ?? Date.now()}`,
      event: eventName,
      orderId: payment?.order_id,
      paymentId: payment?.id ?? refund?.payment_id,
      status: payment?.status ?? refund?.status ?? "received",
      amountPaise: payment?.amount ?? refund?.amount,
      receivedAt: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, event: eventName });
  } catch {
    return NextResponse.json({ error: "Malformed webhook JSON payload." }, { status: 400 });
  }
}
