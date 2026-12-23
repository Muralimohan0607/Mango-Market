import { NextResponse } from "next/server";
import {
  generateInvoicePdf,
  normalizePhoneNumber,
  resolveSafePublicOrigin,
  storeInvoicePdf,
  type InvoiceOrderInput,
} from "@/lib/server/invoice-pdf";

export const runtime = "nodejs";

type DeliveryChannel = "sms" | "whatsapp";

interface ChannelResult {
  status: "sent" | "preview_ready" | "failed";
  provider: string;
  detail: string;
}

const TWILIO_SID_RE = /^AC[a-fA-F0-9]{32}$/;
const TWILIO_TOKEN_RE = /^[a-fA-F0-9]{32}$/;
const META_PHONE_ID_RE = /^\d{8,20}$/;

function readMessagingConfig() {
  const twilioSid = process.env.TWILIO_ACCOUNT_SID?.trim() ?? "";
  const twilioToken = process.env.TWILIO_AUTH_TOKEN?.trim() ?? "";
  const twilioSmsFrom = process.env.TWILIO_SMS_FROM?.trim() ?? "";
  const twilioWaFrom = process.env.TWILIO_WHATSAPP_FROM?.trim() ?? "";
  const metaWaToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim() ?? "";
  const metaWaPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() ?? "";

  const twilioAuthPresent = twilioSid.length > 0 || twilioToken.length > 0;
  const twilioAuthValid = TWILIO_SID_RE.test(twilioSid) && TWILIO_TOKEN_RE.test(twilioToken);

  let twilioIssue: string | null = null;
  if (twilioAuthPresent && !TWILIO_SID_RE.test(twilioSid)) {
    twilioIssue = "TWILIO_ACCOUNT_SID must start with 'AC' followed by 32 hex characters.";
  } else if (twilioAuthPresent && !TWILIO_TOKEN_RE.test(twilioToken)) {
    twilioIssue = "TWILIO_AUTH_TOKEN must be a 32-character hex token from your Twilio Console.";
  }

  const smsAnySet = twilioAuthPresent || twilioSmsFrom.length > 0;
  const smsValid = twilioAuthValid && /^\+\d{7,15}$/.test(twilioSmsFrom.replace(/\s+/g, ""));
  let smsIssue: string | null = twilioIssue;
  if (!smsIssue && smsAnySet && !twilioSmsFrom) {
    smsIssue = "TWILIO_SMS_FROM is missing (e.g. +1XXXXXXXXXX or your Twilio sender number).";
  } else if (!smsIssue && twilioSmsFrom && !/^\+\d{7,15}$/.test(twilioSmsFrom.replace(/\s+/g, ""))) {
    smsIssue = "TWILIO_SMS_FROM must be in E.164 format starting with + (e.g. +1XXXXXXXXXX).";
  }

  const metaWaAnySet = metaWaToken.length > 0 || metaWaPhoneId.length > 0;
  const metaWaValid = metaWaToken.length >= 20 && META_PHONE_ID_RE.test(metaWaPhoneId);
  let metaWaIssue: string | null = null;
  if (metaWaAnySet && !META_PHONE_ID_RE.test(metaWaPhoneId)) {
    metaWaIssue =
      "WHATSAPP_PHONE_NUMBER_ID must be the numeric Phone Number ID from Meta WhatsApp Manager (not your phone number).";
  } else if (metaWaAnySet && metaWaToken.length < 20) {
    metaWaIssue = "WHATSAPP_ACCESS_TOKEN looks incomplete or missing.";
  }

  const twilioWaClean = twilioWaFrom.replace(/^whatsapp:/i, "").replace(/\s+/g, "");
  const twilioWaAnySet = twilioWaFrom.length > 0;
  const twilioWaValid = twilioAuthValid && /^\+\d{7,15}$/.test(twilioWaClean);

  return {
    twilioSid,
    twilioToken,
    twilioSmsFrom: twilioSmsFrom.replace(/\s+/g, ""),
    twilioWaFrom: twilioWaClean ? `whatsapp:${twilioWaClean}` : "",
    metaWaToken,
    metaWaPhoneId,
    smsAnySet,
    smsValid,
    smsIssue,
    metaWaAnySet,
    metaWaValid,
    metaWaIssue,
    twilioWaAnySet,
    twilioWaValid,
  };
}

function sanitizeProviderError(raw: unknown, fallback: string): string {
  const str = String(raw ?? "").replace(/\s+/g, " ").trim();
  if (!str) return fallback;
  return str.slice(0, 180);
}

/**
 * Read-only readiness check returning only booleans, provider names, and format hints.
 * Never returns secret values or prefixes.
 */
export async function GET() {
  const cfg = readMessagingConfig();
  return NextResponse.json({
    sms: {
      configured: cfg.smsValid,
      anyKeyPresent: cfg.smsAnySet,
      provider: cfg.smsValid ? "Twilio SMS" : null,
      issue: cfg.smsValid ? null : cfg.smsIssue,
    },
    whatsapp: {
      configured: cfg.metaWaValid || cfg.twilioWaValid,
      anyKeyPresent: cfg.metaWaAnySet || cfg.twilioWaAnySet,
      provider: cfg.metaWaValid
        ? "WhatsApp Cloud API"
        : cfg.twilioWaValid
        ? "Twilio WhatsApp"
        : null,
      issue:
        cfg.metaWaValid || cfg.twilioWaValid
          ? null
          : cfg.metaWaIssue || (cfg.twilioWaAnySet ? cfg.smsIssue : null),
    },
  });
}

async function sendViaTwilio(params: {
  accountSid: string;
  authToken: string;
  from: string;
  to: string;
  body: string;
  mediaUrl?: string;
}): Promise<{ ok: boolean; detail: string }> {
  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(params.accountSid)}/Messages.json`;
  const form = new URLSearchParams({
    From: params.from,
    To: params.to,
    Body: params.body,
  });
  if (params.mediaUrl) {
    form.set("MediaUrl", params.mediaUrl);
  }
  const auth = Buffer.from(`${params.accountSid}:${params.authToken}`).toString("base64");
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });
  const data = (await res.json().catch(() => ({}))) as {
    sid?: string;
    message?: string;
    code?: number;
  };
  if (!res.ok) {
    if (res.status === 401) {
      return {
        ok: false,
        detail:
          "Twilio rejected credentials (401). Verify TWILIO_ACCOUNT_SID & TWILIO_AUTH_TOKEN in Settings > Secrets.",
      };
    }
    const reason = sanitizeProviderError(data.message, `HTTP ${res.status}`);
    return {
      ok: false,
      detail: data.code ? `Twilio error ${data.code}: ${reason}` : `Twilio error: ${reason}`,
    };
  }
  return {
    ok: true,
    detail: data.sid ? `Sent automatically (Ref: ${data.sid})` : "Sent automatically via Twilio.",
  };
}

async function sendViaMetaWhatsApp(params: {
  accessToken: string;
  phoneNumberId: string;
  toDigits: string;
  body: string;
  pdfUrl: string;
  filename: string;
}): Promise<{ ok: boolean; detail: string }> {
  const endpoint = `https://graph.facebook.com/v21.0/${encodeURIComponent(params.phoneNumberId)}/messages`;
  const headers = {
    Authorization: `Bearer ${params.accessToken}`,
    "Content-Type": "application/json",
  };

  // Attempt 1: Attach PDF document directly when URL is publicly reachable
  const isLocalUrl = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\b/i.test(params.pdfUrl);
  if (!isLocalUrl) {
    const docRes = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: params.toDigits,
        type: "document",
        document: {
          link: params.pdfUrl,
          filename: params.filename,
          caption: params.body.slice(0, 1000),
        },
      }),
    });
    const docData = (await docRes.json().catch(() => ({}))) as {
      messages?: { id?: string }[];
      error?: { message?: string; code?: number };
    };
    if (docRes.ok) {
      const msgId = docData.messages?.[0]?.id;
      return {
        ok: true,
        detail: msgId
          ? `PDF sent automatically on WhatsApp (Ref: ${msgId})`
          : "PDF sent automatically on WhatsApp.",
      };
    }

    // If Meta rejected document fetch (link unreachable / auth), retry as plain text message with link
    const errMsg = sanitizeProviderError(docData.error?.message, "");
    const shouldRetryText =
      docRes.status === 400 && /link|media|download|url|upload/i.test(errMsg);
    if (!shouldRetryText) {
      if (docRes.status === 401 || docData.error?.code === 190) {
        return {
          ok: false,
          detail:
            "WhatsApp access token is invalid or expired. Generate a fresh permanent token in Meta Business Settings.",
        };
      }
      return {
        ok: false,
        detail: docData.error?.code
          ? `WhatsApp error ${docData.error.code}: ${errMsg || `HTTP ${docRes.status}`}`
          : `WhatsApp error: ${errMsg || `HTTP ${docRes.status}`}`,
      };
    }
  }

  // Attempt 2: Send structured text bill summary + direct PDF download link
  const txtRes = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: params.toDigits,
      type: "text",
      text: {
        preview_url: false,
        body: params.body.slice(0, 4096),
      },
    }),
  });
  const txtData = (await txtRes.json().catch(() => ({}))) as {
    messages?: { id?: string }[];
    error?: { message?: string; code?: number };
  };
  if (txtRes.ok) {
    const msgId = txtData.messages?.[0]?.id;
    return {
      ok: true,
      detail: msgId
        ? `Sent automatically on WhatsApp with PDF link (Ref: ${msgId})`
        : "Sent automatically on WhatsApp with PDF link.",
    };
  }
  const errMsg = sanitizeProviderError(txtData.error?.message, `HTTP ${txtRes.status}`);
  if (txtRes.status === 401 || txtData.error?.code === 190) {
    return {
      ok: false,
      detail:
        "WhatsApp access token is invalid or expired. Generate a fresh permanent token in Meta Business Settings.",
    };
  }
  return {
    ok: false,
    detail: txtData.error?.code
      ? `WhatsApp error ${txtData.error.code}: ${errMsg}`
      : `WhatsApp error: ${errMsg}`,
  };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      phone?: string;
      channels?: DeliveryChannel[];
      order?: Partial<InvoiceOrderInput>;
    };

    const normalized = normalizePhoneNumber(body?.phone ?? "");
    if (!normalized) {
      return NextResponse.json(
        { error: "Enter a valid 10-digit Indian mobile number or international number with +." },
        { status: 400 }
      );
    }

    const rawOrder = body?.order;
    if (!rawOrder || typeof rawOrder.orderNumber !== "string" || !rawOrder.orderNumber.trim()) {
      return NextResponse.json({ error: "Missing order details." }, { status: 400 });
    }
    if (!Array.isArray(rawOrder.items) || rawOrder.items.length === 0) {
      return NextResponse.json({ error: "Order must include at least one item." }, { status: 400 });
    }

    const order: InvoiceOrderInput = {
      orderNumber: rawOrder.orderNumber.trim().slice(0, 64),
      createdAt: typeof rawOrder.createdAt === "string" ? rawOrder.createdAt : undefined,
      buyerName: typeof rawOrder.buyerName === "string" ? rawOrder.buyerName.slice(0, 120) : undefined,
      buyerEmail: typeof rawOrder.buyerEmail === "string" ? rawOrder.buyerEmail.slice(0, 160) : undefined,
      buyerPhone: normalized.e164,
      sellerName: typeof rawOrder.sellerName === "string" ? rawOrder.sellerName.slice(0, 120) : undefined,
      shippingAddress:
        typeof rawOrder.shippingAddress === "string" ? rawOrder.shippingAddress.slice(0, 300) : undefined,
      gstin: typeof rawOrder.gstin === "string" ? rawOrder.gstin.toUpperCase().slice(0, 15) : undefined,
      items: rawOrder.items.slice(0, 100).map((it) => ({
        title: String(it.title ?? "Item").slice(0, 140),
        variety: it.variety ? String(it.variety).slice(0, 60) : undefined,
        grade: it.grade ? String(it.grade).slice(0, 40) : undefined,
        quantityKg: Number(it.quantityKg) || 0,
        unitPrice: Number(it.unitPrice) || 0,
        lineTotal: Number(it.lineTotal) || 0,
        unitLabel: it.unitLabel ? String(it.unitLabel).slice(0, 24) : undefined,
      })),
      subtotal: Number(rawOrder.subtotal) || 0,
      shippingFee: Number(rawOrder.shippingFee) || 0,
      discount: Number(rawOrder.discount) || 0,
      totalAmount: Number(rawOrder.totalAmount) || 0,
      paymentMethod:
        typeof rawOrder.paymentMethod === "string" ? rawOrder.paymentMethod.slice(0, 64) : undefined,
      paymentStatus:
        typeof rawOrder.paymentStatus === "string" ? rawOrder.paymentStatus.slice(0, 40) : undefined,
      paymentPlan: rawOrder.paymentPlan === "advance_20" ? "advance_20" : "full",
      amountPaidNow:
        rawOrder.amountPaidNow !== undefined ? Number(rawOrder.amountPaidNow) || 0 : undefined,
      balanceDue: rawOrder.balanceDue !== undefined ? Number(rawOrder.balanceDue) || 0 : undefined,
      escrowStatus:
        typeof rawOrder.escrowStatus === "string" ? rawOrder.escrowStatus.slice(0, 32) : undefined,
      razorpayOrderId:
        typeof rawOrder.razorpayOrderId === "string" ? rawOrder.razorpayOrderId.slice(0, 64) : undefined,
      razorpayPaymentId:
        typeof rawOrder.razorpayPaymentId === "string"
          ? rawOrder.razorpayPaymentId.slice(0, 64)
          : undefined,
      razorpayRefundId:
        typeof rawOrder.razorpayRefundId === "string"
          ? rawOrder.razorpayRefundId.slice(0, 64)
          : undefined,
      bankReference:
        typeof rawOrder.bankReference === "string" ? rawOrder.bankReference.slice(0, 64) : undefined,
    };

    const requestedChannels: DeliveryChannel[] =
      Array.isArray(body.channels) && body.channels.length > 0
        ? body.channels.filter((c): c is DeliveryChannel => c === "sms" || c === "whatsapp")
        : ["sms", "whatsapp"];

    const pdf = generateInvoicePdf(order);
    const { token, filename } = storeInvoicePdf(pdf, order.orderNumber);
    const origin = resolveSafePublicOrigin(req);
    const pdfUrl = `${origin}/api/orders/invoice-pdf/${token}`;

    const totalText = `Rs. ${Math.round(order.totalAmount).toLocaleString("en-IN")}`;
    const paymentLine =
      order.paymentPlan === "advance_20"
        ? `Paid 20% advance: Rs. ${Math.round(order.amountPaidNow ?? 0).toLocaleString("en-IN")} | Balance: Rs. ${Math.round(order.balanceDue ?? 0).toLocaleString("en-IN")}`
        : `Total: ${totalText} (${order.paymentStatus ? order.paymentStatus.replace(/_/g, " ") : "confirmed"})`;
    const refLine = order.razorpayPaymentId ? `Ref: ${order.razorpayPaymentId}\n` : "";

    const messageText =
      `Mango Market Invoice - ${order.orderNumber}\n` +
      `Seller: ${order.sellerName || "Mango Market"}\n` +
      `Items: ${order.items.length}\n` +
      `${paymentLine}\n` +
      `${refLine}` +
      `Download PDF Bill: ${pdfUrl}`;

    const whatsappShareUrl = `https://wa.me/${normalized.waDigits}?text=${encodeURIComponent(messageText)}`;
    const smsShareUrl = `sms:${normalized.e164}?body=${encodeURIComponent(messageText)}`;

    const cfg = readMessagingConfig();
    const channels: { sms?: ChannelResult; whatsapp?: ChannelResult } = {};

    // SMS (automatic via Twilio)
    if (requestedChannels.includes("sms")) {
      if (cfg.smsValid) {
        const res = await sendViaTwilio({
          accountSid: cfg.twilioSid,
          authToken: cfg.twilioToken,
          from: cfg.twilioSmsFrom,
          to: normalized.e164,
          body: messageText,
        });
        channels.sms = {
          status: res.ok ? "sent" : "failed",
          provider: "Twilio SMS",
          detail: res.detail,
        };
      } else {
        channels.sms = {
          status: "preview_ready",
          provider: "Twilio SMS",
          detail: cfg.smsAnySet
            ? "Replace the saved Twilio value in Settings > Secrets with your real Account SID (starts with AC), Auth Token, and sender number."
            : "Connect Twilio in Settings > Secrets to enable automatic SMS bills.",
        };
      }
    }

    // WhatsApp (automatic via Meta WhatsApp Cloud API, with Twilio WhatsApp fallback)
    if (requestedChannels.includes("whatsapp")) {
      let sentWa = false;
      if (cfg.metaWaValid) {
        const res = await sendViaMetaWhatsApp({
          accessToken: cfg.metaWaToken,
          phoneNumberId: cfg.metaWaPhoneId,
          toDigits: normalized.waDigits,
          body: messageText,
          pdfUrl,
          filename,
        });
        channels.whatsapp = {
          status: res.ok ? "sent" : "failed",
          provider: "WhatsApp Cloud API",
          detail: res.detail,
        };
        sentWa = res.ok;
      }

      if (!sentWa && cfg.twilioWaValid) {
        const isLocalUrl = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\b/i.test(pdfUrl);
        const res = await sendViaTwilio({
          accountSid: cfg.twilioSid,
          authToken: cfg.twilioToken,
          from: cfg.twilioWaFrom,
          to: `whatsapp:${normalized.e164}`,
          body: messageText,
          mediaUrl: isLocalUrl ? undefined : pdfUrl,
        });
        channels.whatsapp = {
          status: res.ok ? "sent" : "failed",
          provider: "Twilio WhatsApp",
          detail: res.detail,
        };
      } else if (!channels.whatsapp) {
        channels.whatsapp = {
          status: "preview_ready",
          provider: cfg.metaWaAnySet ? "WhatsApp Cloud API" : "WhatsApp",
          detail: cfg.metaWaAnySet || cfg.twilioWaAnySet
            ? "Replace the saved WhatsApp values in Settings > Secrets with your Meta Phone Number ID and Access Token (or a Twilio WhatsApp number)."
            : "Connect WhatsApp Business (Meta or Twilio) in Settings > Secrets to enable automatic WhatsApp bills.",
        };
      }
    }

    const statuses = Object.values(channels)
      .filter(Boolean)
      .map((c) => c!.status);
    const allSent = statuses.length > 0 && statuses.every((s) => s === "sent");
    const anySent = statuses.some((s) => s === "sent");
    const anyFailed = statuses.some((s) => s === "failed");

    const mode: "live" | "partial" | "failed" | "preview" = allSent
      ? "live"
      : anySent
      ? "partial"
      : anyFailed
      ? "failed"
      : "preview";

    const notice =
      mode === "live"
        ? `PDF bill was automatically delivered to ${normalized.e164} via SMS & WhatsApp.`
        : mode === "partial"
        ? "One channel sent automatically; check the other channel below."
        : mode === "failed"
        ? "Live delivery was rejected by the provider. Check the message above each channel and verify your keys in Settings > Secrets."
        : "Automatic carrier delivery requires real Twilio / WhatsApp Business keys in Settings > Secrets. Your PDF bill is ready to download or share below right now.";

    return NextResponse.json({
      ok: true,
      mode,
      phone: normalized.e164,
      pdfToken: token,
      pdfUrl,
      filename,
      messagePreview: messageText,
      whatsappShareUrl,
      smsShareUrl,
      channels,
      notice,
    });
  } catch {
    return NextResponse.json({ error: "Could not send bill notification." }, { status: 400 });
  }
}
