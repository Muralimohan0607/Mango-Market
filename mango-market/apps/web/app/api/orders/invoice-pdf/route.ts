import { NextResponse } from "next/server";
import {
  generateInvoicePdf,
  sanitizeOrderFilename,
  type InvoiceOrderInput,
} from "@/lib/server/invoice-pdf";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<InvoiceOrderInput>;
    if (!body || typeof body.orderNumber !== "string" || !body.orderNumber.trim()) {
      return NextResponse.json({ error: "Missing order number." }, { status: 400 });
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "Order must include at least one item." }, { status: 400 });
    }

    const order: InvoiceOrderInput = {
      orderNumber: body.orderNumber.trim().slice(0, 64),
      createdAt: typeof body.createdAt === "string" ? body.createdAt : undefined,
      buyerName: typeof body.buyerName === "string" ? body.buyerName.slice(0, 120) : undefined,
      buyerEmail: typeof body.buyerEmail === "string" ? body.buyerEmail.slice(0, 160) : undefined,
      buyerPhone: typeof body.buyerPhone === "string" ? body.buyerPhone.slice(0, 32) : undefined,
      sellerName: typeof body.sellerName === "string" ? body.sellerName.slice(0, 120) : undefined,
      shippingAddress:
        typeof body.shippingAddress === "string" ? body.shippingAddress.slice(0, 300) : undefined,
      gstin: typeof body.gstin === "string" ? body.gstin.toUpperCase().slice(0, 15) : undefined,
      items: body.items.slice(0, 100).map((it) => ({
        title: String(it.title ?? "Item").slice(0, 140),
        variety: it.variety ? String(it.variety).slice(0, 60) : undefined,
        grade: it.grade ? String(it.grade).slice(0, 40) : undefined,
        quantityKg: Number(it.quantityKg) || 0,
        unitPrice: Number(it.unitPrice) || 0,
        lineTotal: Number(it.lineTotal) || 0,
        unitLabel: it.unitLabel ? String(it.unitLabel).slice(0, 24) : undefined,
      })),
      subtotal: Number(body.subtotal) || 0,
      shippingFee: Number(body.shippingFee) || 0,
      discount: Number(body.discount) || 0,
      totalAmount: Number(body.totalAmount) || 0,
      paymentMethod: typeof body.paymentMethod === "string" ? body.paymentMethod.slice(0, 64) : undefined,
      paymentStatus: typeof body.paymentStatus === "string" ? body.paymentStatus.slice(0, 40) : undefined,
      paymentPlan: body.paymentPlan === "advance_20" ? "advance_20" : "full",
      amountPaidNow: body.amountPaidNow !== undefined ? Number(body.amountPaidNow) || 0 : undefined,
      balanceDue: body.balanceDue !== undefined ? Number(body.balanceDue) || 0 : undefined,
      escrowStatus: typeof body.escrowStatus === "string" ? body.escrowStatus.slice(0, 32) : undefined,
      razorpayOrderId:
        typeof body.razorpayOrderId === "string" ? body.razorpayOrderId.slice(0, 64) : undefined,
      razorpayPaymentId:
        typeof body.razorpayPaymentId === "string" ? body.razorpayPaymentId.slice(0, 64) : undefined,
      razorpayRefundId:
        typeof body.razorpayRefundId === "string" ? body.razorpayRefundId.slice(0, 64) : undefined,
      bankReference:
        typeof body.bankReference === "string" ? body.bankReference.slice(0, 64) : undefined,
    };

    const pdf = generateInvoicePdf(order);
    const filename = sanitizeOrderFilename(order.orderNumber);

    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(pdf.length),
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to generate PDF bill." }, { status: 400 });
  }
}
