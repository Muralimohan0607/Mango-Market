import { NextResponse } from "next/server";
import { getRazorpayConfig } from "@/lib/server/razorpay";

export const runtime = "nodejs";

export async function GET() {
  const cfg = getRazorpayConfig();
  return NextResponse.json({
    configured: cfg.configured,
    webhookConfigured: cfg.webhookSecret.length > 0,
    keyFormatInvalid: cfg.keyFormatInvalid,
    keyMode: cfg.keyMode,
    mode: cfg.configured ? "razorpay_live" : "razorpay_sandbox_preview",
    // Public Razorpay Key ID only (strictly validated rzp_test_ / rzp_live_ prefix).
    keyId: cfg.configured ? cfg.keyId : null,
    currency: "INR",
    supportedMethods: ["upi", "card", "netbanking", "wallet", "bank_transfer", "cod"],
  });
}
