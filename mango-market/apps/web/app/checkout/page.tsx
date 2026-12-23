"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Landmark,
  Loader2,
  Lock,
  RefreshCcw,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Wallet,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import type { Order } from "@/lib/types";
import { EmptyState } from "@/components/ui/EmptyState";
import { sendOrderBillNotifications } from "@/lib/invoice-client";
import { cn, formatINR } from "@/lib/utils";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: unknown) => void) => void;
    };
  }
}

type CheckoutStep = 1 | 2 | 3;

interface PaymentOption {
  value: Order["paymentMethod"];
  razorpayKey?: "upi" | "card" | "netbanking" | "wallet";
  title: string;
  knTitle: string;
  desc: string;
  badge?: string;
  icon: typeof Smartphone;
}

const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    value: "Razorpay UPI",
    razorpayKey: "upi",
    title: "UPI (GPay / PhonePe / Paytm)",
    knTitle: "UPI ಪಾವತಿ (GPay / PhonePe / Paytm)",
    desc: "Fastest & zero-fee instant payment via QR or UPI app",
    badge: "Recommended",
    icon: Smartphone,
  },
  {
    value: "Razorpay Card",
    razorpayKey: "card",
    title: "Credit / Debit Card",
    knTitle: "ಕ್ರೆಡಿಟ್ / ಡೆಬಿಟ್ ಕಾರ್ಡ್",
    desc: "Visa, Mastercard & RuPay secured by Razorpay",
    icon: CreditCard,
  },
  {
    value: "Razorpay Net Banking",
    razorpayKey: "netbanking",
    title: "Net Banking",
    knTitle: "ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್",
    desc: "SBI, HDFC, ICICI, Axis, Canara & 50+ Indian banks",
    icon: Landmark,
  },
  {
    value: "Razorpay Wallet",
    razorpayKey: "wallet",
    title: "Wallets & Pay Later",
    knTitle: "ವಾಲೆಟ್ & ಪೇ ಲೇಟರ್",
    desc: "Amazon Pay, Mobikwik, Freecharge & supported wallets",
    icon: Wallet,
  },
  {
    value: "Bank Transfer (NEFT/RTGS)",
    title: "Bank Transfer (NEFT / RTGS)",
    knTitle: "ಬ್ಯಾಂಕ್ ವರ್ಗಾವಣೆ (NEFT / RTGS)",
    desc: "Best for large wholesale & multi-ton orders with UTR entry",
    icon: Building2,
  },
  {
    value: "Cash on Pickup (20% Advance)",
    razorpayKey: "upi",
    title: "Cash on Pickup (20% Advance)",
    knTitle: "ಪಿಕಪ್‌ನಲ್ಲಿ ನಗದು (20% ಮುಂಗಡ)",
    desc: "Reserve harvest now with 20% online advance, 80% at dispatch",
    icon: ShieldCheck,
  },
];

function loadRazorpayCheckoutScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.getElementById("razorpay-checkout-js");
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-checkout-js";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface GatewayStatus {
  configured: boolean;
  webhookConfigured: boolean;
  keyFormatInvalid?: boolean;
  mode: "razorpay_live" | "razorpay_sandbox_preview";
  keyId: string | null;
}

interface PendingSandboxOrder {
  orderId: string;
  receipt: string;
  amountPaise: number;
  payableNowInr: number;
  fullTotalInr: number;
  balanceDueInr: number;
  notice?: string;
}

function CheckoutContent() {
  const router = useRouter();
  const params = useSearchParams();
  const {
    user,
    cart,
    treatmentCart,
    treatmentLiquids,
    listings,
    placeOrdersFromCart,
    recordBillDelivery,
    pushToast,
  } = useStore();
  const { locale, t, formatCurrency } = useI18n();
  const isKn = locale === "kn";

  const [step, setStep] = useState<CheckoutStep>(1);
  const [gatewayStatus, setGatewayStatus] = useState<GatewayStatus>({
    configured: false,
    webhookConfigured: false,
    mode: "razorpay_sandbox_preview",
    keyId: null,
  });

  // Step 1: Delivery & Invoice Details
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [address, setAddress] = useState(user.address);
  const [city, setCity] = useState(user.district);
  const [state, setState] = useState(user.state);
  const [pincode, setPincode] = useState(user.pincode);
  const [promoCode, setPromoCode] = useState(params.get("promo") ?? "");
  const [gstin, setGstin] = useState("");

  // Step 2: Payment Method & Plan
  const [paymentMethod, setPaymentMethod] = useState<Order["paymentMethod"]>("Razorpay UPI");
  const [paymentPlan, setPaymentPlan] = useState<"full" | "advance_20">("full");
  const [upiHandle, setUpiHandle] = useState("");
  const [bankReference, setBankReference] = useState("");

  // Step 3: Payment Execution & Error/Retry
  const [error, setError] = useState<string | null>(null);
  const [paymentFailedMsg, setPaymentFailedMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sandboxOrder, setSandboxOrder] = useState<PendingSandboxOrder | null>(null);

  useEffect(() => {
    fetch("/api/payments/razorpay/status")
      .then((res) => res.json())
      .then((data: GatewayStatus) => {
        if (data && typeof data.configured === "boolean") setGatewayStatus(data);
      })
      .catch(() => {
        // Default safely to sandbox preview if status check fails
      });
  }, []);

  const enriched = cart
    .map((item) => {
      const listing = listings.find((l) => l.id === item.listingId);
      return listing ? { ...item, listing } : null;
    })
    .filter(Boolean) as {
    listingId: string;
    quantityKg: number;
    listing: (typeof listings)[number];
  }[];

  const enrichedTreatments = treatmentCart
    .map((item) => {
      const product = treatmentLiquids.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean) as {
    productId: string;
    quantity: number;
    product: (typeof treatmentLiquids)[number];
  }[];

  const mangoSubtotal = enriched.reduce((s, r) => s + r.listing.pricePerKg * r.quantityKg, 0);
  const treatmentSubtotal = enrichedTreatments.reduce(
    (s, r) => s + r.product.pricePerUnit * r.quantity,
    0
  );
  const subtotal = mangoSubtotal + treatmentSubtotal;
  const mangoShipping = mangoSubtotal === 0 || mangoSubtotal >= 10000 ? 0 : 350;
  const treatmentShipping = treatmentSubtotal === 0 || treatmentSubtotal >= 2500 ? 0 : 120;
  const shipping = mangoShipping + treatmentShipping;
  const promoValid = promoCode.trim().toUpperCase() === "MANGO10";
  const discount = promoValid ? Math.round(subtotal * 0.1) : 0;
  const fullTotal = Math.max(0, subtotal + shipping - discount);
  const effectivePlan: "full" | "advance_20" =
    paymentMethod === "Cash on Pickup (20% Advance)" ? "advance_20" : paymentPlan;
  const payableNow =
    effectivePlan === "advance_20" ? Math.max(1, Math.round(fullTotal * 0.2)) : fullTotal;
  const balanceDue = Math.max(0, fullTotal - payableNow);

  if (enriched.length === 0 && enrichedTreatments.length === 0) {
    return (
      <div className="container-app py-16">
        <EmptyState
          icon={<ShoppingCart className="h-6 w-6" />}
          title="Nothing to check out"
          description="Add mango lots or treatment liquids to your cart before proceeding to checkout."
          actionLabel="Browse Catalogue"
          actionHref="/marketplace"
        />
      </div>
    );
  }

  function validateStep1(): boolean {
    if (!fullName.trim() || !phone.trim() || !address.trim() || !pincode.trim()) {
      setError("Please fill in all required delivery fields.");
      return false;
    }
    const cleanGstin = gstin.trim().toUpperCase();
    if (cleanGstin && !/^[0-9A-Z]{15}$/.test(cleanGstin)) {
      setError("GSTIN must be exactly 15 alphanumeric characters (or leave blank).");
      return false;
    }
    setError(null);
    return true;
  }

  async function finalizeOrder(meta: {
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    paymentMode?: Order["paymentMode"];
    paymentStatus: Order["paymentStatus"];
    escrowStatus?: Order["escrowStatus"];
  }) {
    const fullAddress = `${address.trim()}, ${city.trim()}, ${state.trim()} ${pincode.trim()} (${fullName.trim()} · ${phone.trim()})`;
    const result = placeOrdersFromCart({
      shippingAddress: fullAddress,
      paymentMethod,
      promoCode,
      paymentStatus: meta.paymentStatus,
      razorpayOrderId: meta.razorpayOrderId,
      razorpayPaymentId: meta.razorpayPaymentId,
      paymentMode: meta.paymentMode,
      paymentPlan: effectivePlan,
      gstin: gstin.trim().toUpperCase() || undefined,
      bankReference: bankReference.trim() || undefined,
      escrowStatus: meta.escrowStatus,
    });

    if (!result.ok) {
      setError(result.error ?? "Could not complete order creation.");
      return;
    }

    // Automatically generate PDF bill & send/prepare SMS + WhatsApp notifications
    const createdOrders = result.createdOrders ?? [];
    let liveSentCount = 0;
    let failedCount = 0;
    let preparedCount = 0;
    await Promise.all(
      createdOrders.map(async (ord) => {
        try {
          const delivery = await sendOrderBillNotifications(ord, phone.trim(), ["sms", "whatsapp"]);
          recordBillDelivery(ord.id, {
            billPdfToken: delivery.pdfToken,
            billPdfUrl: delivery.pdfUrl,
            billPhone: delivery.phone,
            smsDeliveryStatus: delivery.channels.sms?.status,
            smsProvider: delivery.channels.sms?.provider,
            smsDetail: delivery.channels.sms?.detail,
            whatsappDeliveryStatus: delivery.channels.whatsapp?.status,
            whatsappProvider: delivery.channels.whatsapp?.provider,
            whatsappDetail: delivery.channels.whatsapp?.detail,
            billDeliveryMode: delivery.mode,
            billSentAt: new Date().toISOString(),
            whatsappShareUrl: delivery.whatsappShareUrl,
            smsShareUrl: delivery.smsShareUrl,
          });
          if (delivery.mode === "live" || delivery.mode === "partial") {
            liveSentCount += 1;
          } else if (delivery.mode === "failed") {
            failedCount += 1;
          } else {
            preparedCount += 1;
          }
        } catch {
          // Order placement succeeded even if messaging endpoint is unavailable
        }
      })
    );

    const billNote =
      liveSentCount > 0
        ? `PDF bill automatically sent to ${phone.trim()} via SMS & WhatsApp.`
        : failedCount > 0
        ? `Order saved, but auto SMS/WhatsApp rejected the saved API keys — open the order to view details.`
        : preparedCount > 0
        ? `PDF bill ready for ${phone.trim()} (add Twilio/WhatsApp keys in Settings > Secrets for auto-delivery).`
        : "";

    pushToast({
      title: meta.razorpayPaymentId
        ? `Payment verified (${meta.razorpayPaymentId})`
        : "Order placed successfully",
      description: [
        effectivePlan === "advance_20"
          ? `20% advance (${formatINR(payableNow)}) recorded. Balance ${formatINR(balanceDue)} due at dispatch.`
          : "Funds are held securely in escrow until delivery is confirmed.",
        billNote,
      ]
        .filter(Boolean)
        .join(" "),
      variant: "success",
    });

    if (result.orderIds && result.orderIds.length === 1) {
      router.push(`/orders/${result.orderIds[0]}`);
    } else {
      router.push("/orders");
    }
  }

  async function startRazorpayCheckout() {
    if (!validateStep1()) {
      setStep(1);
      return;
    }

    setError(null);
    setPaymentFailedMsg(null);
    setSubmitting(true);

    // Offline Bank Transfer (NEFT/RTGS) logs order immediately awaiting reference reconciliation
    if (paymentMethod === "Bank Transfer (NEFT/RTGS)") {
      setSubmitting(false);
      finalizeOrder({
        paymentStatus: "pending",
        paymentMode: gatewayStatus.mode,
      });
      return;
    }

    try {
      const createRes = await fetch("/api/payments/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mangoes: enriched.map((e) => ({
            id: e.listingId,
            quantity: e.quantityKg,
            fallbackUnitPrice: e.listing.pricePerKg,
          })),
          treatments: enrichedTreatments.map((tItem) => ({
            id: tItem.productId,
            quantity: tItem.quantity,
          })),
          promoCode,
          paymentPlan: effectivePlan,
          gstin: gstin.trim().toUpperCase(),
          customerEmail: email.trim(),
          customerName: fullName.trim(),
        }),
      });

      const created = (await createRes.json()) as {
        mode?: "razorpay_live" | "razorpay_sandbox_preview";
        keyId?: string | null;
        orderId?: string;
        amountPaise?: number;
        receipt?: string;
        notice?: string;
        pricing?: {
          fullTotalInr: number;
          payableNowInr: number;
          balanceDueInr: number;
        };
        error?: string;
      };

      if (!createRes.ok || !created.orderId || !created.pricing) {
        setError(created.error ?? "Unable to initialize Razorpay order.");
        setSubmitting(false);
        return;
      }

      // 1) LIVE / TEST-KEY RAZORPAY CHECKOUT MODAL
      if (created.mode === "razorpay_live" && created.keyId) {
        const loaded = await loadRazorpayCheckoutScript();
        if (!loaded || !window.Razorpay) {
          setError("Could not load Razorpay Checkout script. Please check your internet connection and retry.");
          setSubmitting(false);
          return;
        }

        const selectedOption = PAYMENT_OPTIONS.find((o) => o.value === paymentMethod);
        const rzp = new window.Razorpay({
          key: created.keyId,
          amount: created.amountPaise,
          currency: "INR",
          name: "Mango Market",
          description:
            effectivePlan === "advance_20"
              ? `20% Advance Deposit (${created.receipt})`
              : `Order Payment (${created.receipt})`,
          order_id: created.orderId,
          prefill: {
            name: fullName.trim(),
            email: email.trim(),
            contact: phone.trim(),
            ...(selectedOption?.razorpayKey === "upi" && upiHandle.trim()
              ? { vpa: upiHandle.trim() }
              : {}),
          },
          method: selectedOption?.razorpayKey
            ? {
                upi: selectedOption.razorpayKey === "upi",
                card: selectedOption.razorpayKey === "card",
                netbanking: selectedOption.razorpayKey === "netbanking",
                wallet: selectedOption.razorpayKey === "wallet",
              }
            : undefined,
          notes: {
            receipt: created.receipt ?? "",
            payment_plan: effectivePlan,
          },
          theme: {
            color: "#1B5E20",
          },
          handler: async (resp: {
            razorpay_order_id?: string;
            razorpay_payment_id?: string;
            razorpay_signature?: string;
          }) => {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature,
                paymentMethod,
              }),
            });
            const verified = (await verifyRes.json()) as {
              verified?: boolean;
              orderId?: string;
              paymentId?: string;
              error?: string;
            };
            if (!verifyRes.ok || !verified.verified) {
              setPaymentFailedMsg(
                verified.error ?? "Signature verification failed. Your order was not charged."
              );
              setSubmitting(false);
              return;
            }
            setSubmitting(false);
            finalizeOrder({
              razorpayOrderId: verified.orderId,
              razorpayPaymentId: verified.paymentId,
              paymentMode: "razorpay_live",
              paymentStatus: effectivePlan === "advance_20" ? "partial_advance" : "escrow_held",
              escrowStatus: "held",
            });
          },
          modal: {
            ondismiss: () => {
              setPaymentFailedMsg("Razorpay checkout was closed before completing payment. You can retry anytime.");
              setSubmitting(false);
            },
          },
        });

        rzp.on("payment.failed", () => {
          setPaymentFailedMsg("Payment attempt failed or timed out. Please retry or choose another method.");
          setSubmitting(false);
        });

        rzp.open();
        return;
      }

      // 2) SANDBOX PREVIEW MODAL (no Razorpay API keys configured yet)
      setSandboxOrder({
        orderId: created.orderId,
        receipt: created.receipt ?? "",
        amountPaise: created.amountPaise ?? payableNow * 100,
        payableNowInr: created.pricing.payableNowInr,
        fullTotalInr: created.pricing.fullTotalInr,
        balanceDueInr: created.pricing.balanceDueInr,
        notice: created.notice,
      });
      setSubmitting(false);
    } catch {
      setError("Network error while reaching the payment server. Please retry.");
      setSubmitting(false);
    }
  }

  async function confirmSandboxPayment() {
    if (!sandboxOrder) return;
    setSubmitting(true);
    try {
      const verifyRes = await fetch("/api/payments/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: sandboxOrder.orderId,
          sandbox: true,
          paymentMethod,
        }),
      });
      const verified = (await verifyRes.json()) as {
        verified?: boolean;
        orderId?: string;
        paymentId?: string;
        error?: string;
      };
      if (!verifyRes.ok || !verified.verified) {
        setPaymentFailedMsg(verified.error ?? "Could not confirm sandbox payment.");
        setSandboxOrder(null);
        setSubmitting(false);
        return;
      }
      setSandboxOrder(null);
      setSubmitting(false);
      finalizeOrder({
        razorpayOrderId: verified.orderId,
        razorpayPaymentId: verified.paymentId,
        paymentMode: "razorpay_sandbox_preview",
        paymentStatus: effectivePlan === "advance_20" ? "partial_advance" : "escrow_held",
        escrowStatus: "held",
      });
    } catch {
      setPaymentFailedMsg("Network error verifying sandbox payment. Please retry.");
      setSandboxOrder(null);
      setSubmitting(false);
    }
  }

  const stepsMeta = [
    { num: 1 as const, label: isKn ? "1. ವಿಳಾಸ & ವಿವರ" : "1. Delivery & GST" },
    { num: 2 as const, label: isKn ? "2. Razorpay ವಿಧಾನ" : "2. Razorpay Method" },
    { num: 3 as const, label: isKn ? "3. ಪರಿಶೀಲಿಸಿ & ಪಾವತಿ" : "3. Review & Pay" },
  ];

  return (
    <div className="container-app py-8 sm:py-10">
      <Link
        href="/cart"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-orchard-700 hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Cart
      </Link>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orchard-700">
            <Lock className="h-3.5 w-3.5" />
            Secured by Razorpay · Escrow Protected
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-orchard-900">
            {isKn ? "Razorpay ಚೆಕ್‌ಔಟ್" : "Checkout with Razorpay"}
          </h1>
          <p className="mt-1 text-sm text-orchard-900/65">
            {gatewayStatus.configured
              ? "Live Razorpay gateway connected — server-verified HMAC-SHA256 signatures enabled."
              : gatewayStatus.keyFormatInvalid
              ? "Sandbox Preview active — your saved RAZORPAY_KEY_ID must start with rzp_test_ or rzp_live_ to connect live Razorpay."
              : "Razorpay Sandbox Preview mode — add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in Settings > Secrets for live charges."}
          </p>
        </div>

        <span
          className={cn(
            "inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold",
            gatewayStatus.configured
              ? "border-emerald-300 bg-emerald-50 text-emerald-900"
              : "border-mango-300 bg-mango-50 text-mango-900"
          )}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {gatewayStatus.configured ? "Razorpay Keys Connected" : "Sandbox Preview Mode"}
        </span>
      </div>

      {locale !== "en" && (
        <div className="mt-4 rounded-xl border border-mango-300 bg-mango-50 p-3.5 text-xs text-mango-900">
          <strong>Translation review policy:</strong> {t.common.paymentLegalNotice}
        </div>
      )}

      {/* 3-Step Interactive Stepper */}
      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        {stepsMeta.map((s) => {
          const active = step === s.num;
          const done = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num === 1 || validateStep1()) setStep(s.num);
              }}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-bold transition sm:text-sm",
                active
                  ? "border-orchard-700 bg-orchard-700 text-white shadow-sm"
                  : done
                  ? "border-orchard-300 bg-orchard-50 text-orchard-900"
                  : "border-orchard-200 bg-white text-orchard-900/60 hover:bg-orchard-50/60"
              )}
            >
              {done && <CheckCircle2 className="h-4 w-4 shrink-0 text-orchard-700" />}
              <span className="truncate">{s.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Left Step Panel */}
        <div className="space-y-6 lg:col-span-7">
          {/* STEP 1: DELIVERY & GST */}
          {step === 1 && (
            <div className="card p-6">
              <h2 className="text-lg font-bold text-orchard-900">
                {isKn ? "1. ವಿತರಣಾ ವಿವರ & GST ಬಿಲ್" : "1. Delivery Details & Optional GSTIN"}
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Full Name *</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Mobile Number (auto PDF bill via SMS & WhatsApp) *</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Email (for PDF receipt & tracking)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Street / Mandi / Warehouse Address *</label>
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">City / District *</label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">State *</label>
                  <input
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">PIN Code *</label>
                  <input
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Promo Code</label>
                  <input
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Try MANGO10"
                    className="input"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">GSTIN (Optional — for B2B Tax Invoice)</label>
                  <input
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    placeholder="e.g. 29ABCDE1234F1Z5"
                    maxLength={15}
                    className="input uppercase"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep1()) setStep(2);
                  }}
                  className="btn-primary text-sm"
                >
                  {isKn ? "ಮುಂದಿನದು: ಪಾವತಿ ವಿಧಾನ" : "Continue to Razorpay Methods"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: RAZORPAY PAYMENT METHODS & PLAN */}
          {step === 2 && (
            <div className="space-y-5">
              {/* Payment Plan Toggle */}
              <div className="card p-6">
                <h2 className="text-lg font-bold text-orchard-900">
                  {isKn ? "2A. ಪಾವತಿ ಯೋಜನೆ" : "2A. Choose Payment Schedule"}
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentPlan("full")}
                    disabled={paymentMethod === "Cash on Pickup (20% Advance)"}
                    className={cn(
                      "rounded-2xl border p-4 text-left transition disabled:opacity-50",
                      effectivePlan === "full"
                        ? "border-orchard-600 bg-orchard-50 ring-2 ring-orchard-500/20"
                        : "border-orchard-200 bg-white hover:bg-orchard-50/40"
                    )}
                  >
                    <p className="text-sm font-extrabold text-orchard-900">
                      Pay 100% Now · {formatINR(fullTotal)}
                    </p>
                    <p className="mt-1 text-xs text-orchard-900/60">
                      Escrow protected — released to farmer only after delivery confirmation.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentPlan("advance_20")}
                    className={cn(
                      "rounded-2xl border p-4 text-left transition",
                      effectivePlan === "advance_20"
                        ? "border-orchard-600 bg-orchard-50 ring-2 ring-orchard-500/20"
                        : "border-orchard-200 bg-white hover:bg-orchard-50/40"
                    )}
                  >
                    <p className="text-sm font-extrabold text-orchard-900">
                      Pay 20% Advance · {formatINR(Math.max(1, Math.round(fullTotal * 0.2)))}
                    </p>
                    <p className="mt-1 text-xs text-orchard-900/60">
                      Lock harvest batch now; pay remaining 80% at packhouse dispatch.
                    </p>
                  </button>
                </div>
              </div>

              {/* Payment Method Cards */}
              <div className="card p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-orchard-900">
                  <CreditCard className="h-5 w-5 text-orchard-600" />
                  {isKn ? "2B. Razorpay ಪಾವತಿ ವಿಧಾನ" : "2B. Select Payment Method"}
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const selected = paymentMethod === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(opt.value);
                          if (opt.value === "Cash on Pickup (20% Advance)") {
                            setPaymentPlan("advance_20");
                          }
                        }}
                        className={cn(
                          "rounded-2xl border p-4 text-left transition",
                          selected
                            ? "border-orchard-600 bg-orchard-50 ring-2 ring-orchard-500/20"
                            : "border-orchard-200 bg-white hover:bg-orchard-50/40"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4 shrink-0 text-orchard-700" />
                            <span className="text-sm font-bold text-orchard-900">
                              {isKn ? opt.knTitle : opt.title}
                            </span>
                          </div>
                          {selected && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-orchard-600" />
                          )}
                        </div>
                        <p className="mt-1.5 text-xs text-orchard-900/60">{opt.desc}</p>
                        {opt.badge && (
                          <span className="mt-2 inline-flex rounded-full bg-mango-100 px-2 py-0.5 text-[10px] font-bold text-mango-900">
                            {opt.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Method-Specific Inputs */}
                {paymentMethod === "Razorpay UPI" && (
                  <div className="mt-4 rounded-xl bg-orchard-50/70 p-4">
                    <label className="label">Preferred UPI ID (Optional prefill)</label>
                    <input
                      value={upiHandle}
                      onChange={(e) => setUpiHandle(e.target.value)}
                      placeholder="name@okhdfcbank / mobile@ybl"
                      className="input bg-white"
                    />
                  </div>
                )}

                {paymentMethod === "Bank Transfer (NEFT/RTGS)" && (
                  <div className="mt-4 rounded-xl bg-orchard-50/70 p-4">
                    <label className="label">NEFT / RTGS UTR Reference (Optional)</label>
                    <input
                      value={bankReference}
                      onChange={(e) => setBankReference(e.target.value)}
                      placeholder="Enter UTR once transfer is sent (or leave blank)"
                      className="input bg-white"
                    />
                  </div>
                )}

                <div className="mt-6 flex items-center justify-between gap-3">
                  <button type="button" onClick={() => setStep(1)} className="btn-secondary text-xs">
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back
                  </button>
                  <button type="button" onClick={() => setStep(3)} className="btn-primary text-sm">
                    {isKn ? "ಮುಂದಿನದು: ಪರಿಶೀಲನೆ" : "Review & Pay"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: FINAL REVIEW & PAY */}
          {step === 3 && (
            <div className="card space-y-5 p-6">
              <h2 className="text-lg font-bold text-orchard-900">
                {isKn ? "3. ಆರ್ಡರ್ ಪರಿಶೀಲಿಸಿ & Razorpay ಪಾವತಿ" : "3. Verify Details & Pay Securely"}
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-orchard-100 bg-orchard-50/50 p-4 text-xs">
                  <p className="font-bold text-orchard-900">Delivery To</p>
                  <p className="mt-1 text-orchard-900/75">{fullName} · {phone}</p>
                  <p className="mt-0.5 text-orchard-900/70">
                    {address}, {city}, {state} {pincode}
                  </p>
                  {gstin && <p className="mt-1 font-semibold text-orchard-800">GSTIN: {gstin}</p>}
                </div>
                <div className="rounded-xl border border-orchard-100 bg-orchard-50/50 p-4 text-xs">
                  <p className="font-bold text-orchard-900">Payment Setup</p>
                  <p className="mt-1 text-orchard-900/80">{paymentMethod}</p>
                  <p className="mt-0.5 text-orchard-900/65">
                    {effectivePlan === "advance_20"
                      ? `20% Advance (${formatINR(payableNow)}) + ${formatINR(balanceDue)} at dispatch`
                      : `Full Payment (${formatINR(fullTotal)}) · Escrow Protected`}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-orchard-700">
                    {gatewayStatus.configured
                      ? "Razorpay live order + HMAC-SHA256 verification"
                      : "Razorpay Sandbox Preview (no real charge)"}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-950">
                <p className="font-bold">Escrow & Fresh-Produce Refund Guarantee</p>
                <p className="mt-1 text-emerald-900/80">
                  Full refund if cancelled before dispatch. For damaged fruit after delivery, report
                  with photos inside Orders to trigger a replacement or Razorpay refund (5–7 business
                  days).
                </p>
              </div>

              {paymentFailedMsg && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{paymentFailedMsg}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void startRazorpayCheckout()}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800"
                  >
                    <RefreshCcw className="h-3.5 w-3.5" />
                    Retry Payment
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Change Method
                </button>
                <button
                  type="button"
                  onClick={() => void startRazorpayCheckout()}
                  disabled={submitting}
                  className="btn-mango px-6 py-3 text-sm disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Connecting Razorpay…
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      {paymentMethod === "Bank Transfer (NEFT/RTGS)"
                        ? `Confirm Order (${formatINR(payableNow)})`
                        : `Pay ${formatINR(payableNow)} via Razorpay`}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Sticky Order Summary */}
        <div className="lg:col-span-5">
          <div className="card sticky top-28 p-6">
            <h2 className="text-lg font-bold text-orchard-900">Order Review</h2>
            <div className="mt-4 space-y-3 divide-y divide-orchard-100">
              {enriched.map(({ listing, quantityKg }) => (
                <div key={listing.id} className="flex items-center gap-3 pt-3 first:pt-0">
                  <img
                    src={listing.images[0]}
                    alt={listing.title}
                    className="h-14 w-16 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-orchard-900">{listing.title}</p>
                    <p className="text-xs text-orchard-900/60 tabular-nums">
                      {quantityKg} kg × {formatINR(listing.pricePerKg)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-orchard-900 tabular-nums">
                    {formatINR(listing.pricePerKg * quantityKg)}
                  </span>
                </div>
              ))}
              {enrichedTreatments.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-3 pt-3 first:pt-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="h-14 w-16 rounded-lg bg-mango-50 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-orchard-900">{product.name}</p>
                    <p className="text-xs text-orchard-900/60 tabular-nums">
                      {quantity} {product.unitLabel}(s) × {formatINR(product.pricePerUnit)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-orchard-900 tabular-nums">
                    {formatINR(product.pricePerUnit * quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-orchard-100 pt-4 text-sm">
              <div className="flex justify-between text-orchard-900/75">
                <span>Subtotal</span>
                <span className="font-semibold text-orchard-900 tabular-nums">
                  {formatINR(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-orchard-900/75">
                <span>Shipping</span>
                <span className="font-semibold text-orchard-900 tabular-nums">
                  {shipping === 0 ? "Free" : formatINR(shipping)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-orchard-700">
                  <span>Discount (MANGO10)</span>
                  <span className="font-bold tabular-nums">−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-orchard-100 pt-2 text-base font-extrabold text-orchard-900">
                <span>Order Total</span>
                <span className="tabular-nums">{formatCurrency(fullTotal)}</span>
              </div>
              {effectivePlan === "advance_20" && (
                <>
                  <div className="flex justify-between text-sm font-bold text-orchard-700">
                    <span>Payable Now (20% Advance)</span>
                    <span className="tabular-nums">{formatINR(payableNow)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-orchard-900/60">
                    <span>Balance at dispatch (80%)</span>
                    <span className="tabular-nums">{formatINR(balanceDue)}</span>
                  </div>
                </>
              )}
            </div>

            <p className="mt-4 text-center text-[11px] text-orchard-900/55">
              Card, UPI, and bank credentials are handled by Razorpay Checkout — never stored on
              Mango Market servers.
            </p>
          </div>
        </div>
      </div>

      {/* Razorpay Sandbox Preview Modal (shown only when RAZORPAY_KEY_ID/SECRET are not set yet) */}
      {sandboxOrder && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-orchard-950/65 backdrop-blur-sm"
            onClick={() => setSandboxOrder(null)}
          />
          <div className="animate-fade-up relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-orchard-800 px-5 py-4 text-white">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-mango-200">
                  Razorpay Sandbox Preview
                </p>
                <p className="font-display text-lg font-extrabold">Mango Market</p>
              </div>
              <button
                type="button"
                onClick={() => setSandboxOrder(null)}
                aria-label="Close payment preview"
                className="rounded-lg p-1 text-white/80 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between rounded-xl bg-orchard-50 p-3.5">
                <div>
                  <p className="text-xs text-orchard-900/60">Amount Due Now</p>
                  <p className="font-display text-2xl font-extrabold text-orchard-950 tabular-nums">
                    {formatINR(sandboxOrder.payableNowInr)}
                  </p>
                </div>
                <div className="text-right text-[11px] text-orchard-900/65">
                  <p className="font-semibold text-orchard-900">{paymentMethod}</p>
                  <p className="mt-0.5 font-mono">{sandboxOrder.orderId}</p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-orchard-900/70">
                {sandboxOrder.notice}
              </p>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void confirmSandboxPayment()}
                  className="btn-mango w-full py-3 text-sm"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Simulate Successful Payment
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setSandboxOrder(null);
                    setPaymentFailedMsg(
                      "Simulated payment failure. Your cart is safe — tap Retry Payment to try again."
                    );
                  }}
                  className="btn-secondary w-full text-xs text-red-700"
                >
                  Simulate Failed Payment (Test Retry)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="container-app py-16 text-center text-sm text-orchard-700">
          Loading Razorpay checkout…
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
