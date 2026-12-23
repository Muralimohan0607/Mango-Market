import crypto from "node:crypto";

export interface InvoiceItemInput {
  title: string;
  variety?: string;
  grade?: string;
  quantityKg: number;
  unitPrice: number;
  lineTotal: number;
  unitLabel?: string;
}

export interface InvoiceOrderInput {
  orderNumber: string;
  createdAt?: string;
  buyerName?: string;
  buyerEmail?: string;
  buyerPhone?: string;
  sellerName?: string;
  shippingAddress?: string;
  gstin?: string;
  items: InvoiceItemInput[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  totalAmount: number;
  paymentMethod?: string;
  paymentStatus?: string;
  paymentPlan?: "full" | "advance_20";
  amountPaidNow?: number;
  balanceDue?: number;
  escrowStatus?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpayRefundId?: string;
  bankReference?: string;
}

interface StoredPdf {
  buffer: Buffer;
  filename: string;
  orderNumber: string;
  expiresAt: number;
}

const PDF_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_STORED_PDFS = 50;
const HEX_TOKEN_RE = /^[a-f0-9]{32}$/;

const globalStore = globalThis as unknown as {
  __mangoInvoicePdfCache?: Map<string, StoredPdf>;
};

function getPdfCache(): Map<string, StoredPdf> {
  if (!globalStore.__mangoInvoicePdfCache) {
    globalStore.__mangoInvoicePdfCache = new Map();
  }
  return globalStore.__mangoInvoicePdfCache;
}

function pruneExpiredPdfs(cache: Map<string, StoredPdf>) {
  const now = Date.now();
  for (const [k, v] of cache.entries()) {
    if (v.expiresAt <= now) cache.delete(k);
  }
  while (cache.size >= MAX_STORED_PDFS) {
    const oldestKey = cache.keys().next().value;
    if (!oldestKey) break;
    cache.delete(oldestKey);
  }
}

export function sanitizeOrderFilename(orderNumber: string): string {
  const cleaned = String(orderNumber || "order")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return `Invoice-${cleaned || "order"}.pdf`;
}

export function storeInvoicePdf(buffer: Buffer, orderNumber: string): { token: string; filename: string } {
  const cache = getPdfCache();
  pruneExpiredPdfs(cache);
  const token = crypto.randomBytes(16).toString("hex");
  const filename = sanitizeOrderFilename(orderNumber);
  cache.set(token, {
    buffer,
    filename,
    orderNumber,
    expiresAt: Date.now() + PDF_TTL_MS,
  });
  return { token, filename };
}

export function getStoredInvoicePdf(token: string): StoredPdf | null {
  if (!HEX_TOKEN_RE.test(token)) return null;
  const cache = getPdfCache();
  const entry = cache.get(token);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    cache.delete(token);
    return null;
  }
  return entry;
}

function toPdfAscii(raw: unknown): string {
  const str = String(raw ?? "")
    .replace(/₹/g, "Rs. ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/·/g, " | ")
    .replace(/×/g, "x")
    .replace(/−/g, "-")
    .replace(/[^\x20-\x7E]/g, " ");
  return str.replace(/\s+/g, " ").trim();
}

function escapePdfText(text: string): string {
  return toPdfAscii(text)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function formatRs(amount: number): string {
  const n = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${n.toLocaleString("en-IN")}`;
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = toPdfAscii(text);
  if (!clean) return [""];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (word.length > maxChars) {
        for (let i = 0; i < word.length; i += maxChars) {
          lines.push(word.slice(i, i + maxChars));
        }
        current = "";
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

function formatDateLabel(iso?: string): string {
  if (!iso) return new Date().toISOString().slice(0, 10);
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return toPdfAscii(iso).slice(0, 20);
  return d.toISOString().slice(0, 10);
}

function rgb(r: number, g: number, b: number): string {
  return `${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)}`;
}

class PageCanvas {
  readonly width = 595.28; // A4 pt
  readonly height = 841.89;
  cmds: string[] = [];

  rectFill(x: number, y: number, w: number, h: number, color: [number, number, number]) {
    this.cmds.push(`${rgb(color[0], color[1], color[2])} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  }

  rectStroke(
    x: number,
    y: number,
    w: number,
    h: number,
    color: [number, number, number],
    lineWidth = 0.75
  ) {
    this.cmds.push(
      `${lineWidth.toFixed(2)} w ${rgb(color[0], color[1], color[2])} RG ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`
    );
  }

  line(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: [number, number, number],
    lineWidth = 0.75
  ) {
    this.cmds.push(
      `${lineWidth.toFixed(2)} w ${rgb(color[0], color[1], color[2])} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`
    );
  }

  text(
    x: number,
    y: number,
    str: string,
    opts?: {
      size?: number;
      bold?: boolean;
      color?: [number, number, number];
      align?: "left" | "right";
    }
  ) {
    const size = opts?.size ?? 10;
    const font = opts?.bold ? "F2" : "F1";
    const color = opts?.color ?? [24, 38, 24];
    const clean = toPdfAscii(str);
    let drawX = x;
    if (opts?.align === "right") {
      // Conservative Helvetica glyph-width approximation
      const avgFactor = opts.bold ? 0.54 : 0.5;
      drawX = x - clean.length * size * avgFactor;
    }
    this.cmds.push(
      `BT /${font} ${size.toFixed(1)} Tf ${rgb(color[0], color[1], color[2])} rg 1 0 0 1 ${drawX.toFixed(2)} ${y.toFixed(2)} Tm (${escapePdfText(clean)}) Tj ET`
    );
  }

  buildStream(): string {
    return this.cmds.join("\n");
  }
}

const ORCHARD_DARK: [number, number, number] = [27, 94, 32];
const ORCHARD_SOFT: [number, number, number] = [238, 246, 238];
const MANGO_GOLD: [number, number, number] = [245, 166, 35];
const BORDER_LIGHT: [number, number, number] = [208, 224, 208];
const TEXT_DARK: [number, number, number] = [20, 42, 22];
const TEXT_MUTED: [number, number, number] = [85, 102, 86];
const WHITE: [number, number, number] = [255, 255, 255];

export function generateInvoicePdf(order: InvoiceOrderInput): Buffer {
  const margin = 42;
  const contentW = 595.28 - margin * 2;
  const pages: PageCanvas[] = [];
  let page = new PageCanvas();
  pages.push(page);

  const drawHeader = (p: PageCanvas, continuation: boolean) => {
    p.rectFill(0, p.height - 92, p.width, 92, ORCHARD_DARK);
    p.rectFill(0, p.height - 97, p.width, 5, MANGO_GOLD);
    p.text(margin, p.height - 40, "MANGO MARKET", { size: 22, bold: true, color: WHITE });
    p.text(margin, p.height - 58, "Farm-Direct Mango Marketplace  |  Tax Invoice / Order Bill", {
      size: 9.5,
      color: [220, 238, 220],
    });
    p.text(margin, p.height - 74, "Direct Orchards  |  Escrow Protected  |  India", {
      size: 8.5,
      color: [248, 219, 152],
    });
    p.text(p.width - margin, p.height - 38, continuation ? "INVOICE (CONT.)" : "TAX INVOICE", {
      size: 13,
      bold: true,
      color: WHITE,
      align: "right",
    });
    p.text(p.width - margin, p.height - 55, `No: ${order.orderNumber}`, {
      size: 9.5,
      bold: true,
      color: [248, 219, 152],
      align: "right",
    });
    p.text(p.width - margin, p.height - 71, `Date: ${formatDateLabel(order.createdAt)}`, {
      size: 8.5,
      color: [220, 238, 220],
      align: "right",
    });
  };

  drawHeader(page, false);
  let y = page.height - 122;

  // Seller & Buyer info boxes
  const boxGap = 14;
  const boxW = (contentW - boxGap) / 2;
  const boxH = 104;

  // Left: Sold By / Order Meta
  page.rectFill(margin, y - boxH, boxW, boxH, ORCHARD_SOFT);
  page.rectStroke(margin, y - boxH, boxW, boxH, BORDER_LIGHT);
  page.text(margin + 12, y - 18, "SOLD BY (FARM / SUPPLIER)", {
    size: 7.5,
    bold: true,
    color: ORCHARD_DARK,
  });
  let ly = y - 34;
  for (const line of wrapText(order.sellerName || "Verified Mango Market Seller", 38).slice(0, 2)) {
    page.text(margin + 12, ly, line, { size: 9.5, bold: true, color: TEXT_DARK });
    ly -= 12;
  }
  page.text(margin + 12, ly - 4, `Order #: ${toPdfAscii(order.orderNumber)}`, {
    size: 8.5,
    color: TEXT_MUTED,
  });
  page.text(margin + 12, ly - 17, `Status: ${toPdfAscii(order.paymentStatus || "pending").replace(/_/g, " ").toUpperCase()}`, {
    size: 8.5,
    bold: true,
    color: ORCHARD_DARK,
  });
  if (order.escrowStatus) {
    page.text(margin + 12, ly - 30, `Escrow: ${toPdfAscii(order.escrowStatus).toUpperCase()}`, {
      size: 8.5,
      color: TEXT_MUTED,
    });
  }

  // Right: Bill To
  const rx = margin + boxW + boxGap;
  page.rectFill(rx, y - boxH, boxW, boxH, WHITE);
  page.rectStroke(rx, y - boxH, boxW, boxH, BORDER_LIGHT);
  page.text(rx + 12, y - 18, "BILLED & SHIPPED TO", {
    size: 7.5,
    bold: true,
    color: ORCHARD_DARK,
  });
  let ry = y - 34;
  page.text(rx + 12, ry, toPdfAscii(order.buyerName || "Valued Buyer").slice(0, 38), {
    size: 9.5,
    bold: true,
    color: TEXT_DARK,
  });
  ry -= 12;
  if (order.buyerPhone) {
    page.text(rx + 12, ry, `Phone: ${toPdfAscii(order.buyerPhone)}`, { size: 8.2, color: TEXT_MUTED });
    ry -= 11;
  }
  if (order.buyerEmail) {
    page.text(rx + 12, ry, `Email: ${toPdfAscii(order.buyerEmail).slice(0, 38)}`, {
      size: 8.2,
      color: TEXT_MUTED,
    });
    ry -= 11;
  }
  if (order.gstin) {
    page.text(rx + 12, ry, `GSTIN: ${toPdfAscii(order.gstin)}`, {
      size: 8.2,
      bold: true,
      color: ORCHARD_DARK,
    });
    ry -= 11;
  }
  const addrLines = wrapText(order.shippingAddress || "Address on file", 40);
  for (const line of addrLines.slice(0, 3)) {
    if (ry < y - boxH + 6) break;
    page.text(rx + 12, ry, line, { size: 7.8, color: TEXT_MUTED });
    ry -= 10;
  }

  y -= boxH + 22;

  // Table Header
  const colItemX = margin + 10;
  const colQtyX = margin + 300;
  const colRateX = margin + 405;
  const colTotalX = margin + contentW - 10;

  const drawTableHeader = (p: PageCanvas, topY: number) => {
    p.rectFill(margin, topY - 24, contentW, 24, ORCHARD_DARK);
    p.text(colItemX, topY - 15.5, "ITEM / VARIETY", { size: 8.5, bold: true, color: WHITE });
    p.text(colQtyX, topY - 15.5, "QTY", { size: 8.5, bold: true, color: WHITE });
    p.text(colRateX, topY - 15.5, "RATE", { size: 8.5, bold: true, color: WHITE, align: "right" });
    p.text(colTotalX, topY - 15.5, "AMOUNT", { size: 8.5, bold: true, color: WHITE, align: "right" });
    return topY - 24;
  };

  y = drawTableHeader(page, y);

  order.items.forEach((item, idx) => {
    const titleLines = wrapText(item.title, 44).slice(0, 2);
    const subParts = [item.variety, item.grade].filter(Boolean).join(" | ");
    const rowH = Math.max(28, 14 + titleLines.length * 11 + (subParts ? 10 : 0));

    if (y - rowH < 185) {
      page = new PageCanvas();
      pages.push(page);
      drawHeader(page, true);
      y = drawTableHeader(page, page.height - 122);
    }

    if (idx % 2 === 1) {
      page.rectFill(margin, y - rowH, contentW, rowH, [247, 251, 247]);
    }
    page.line(margin, y - rowH, margin + contentW, y - rowH, BORDER_LIGHT, 0.5);

    let ty = y - 13;
    for (const line of titleLines) {
      page.text(colItemX, ty, line, { size: 9, bold: true, color: TEXT_DARK });
      ty -= 11;
    }
    if (subParts) {
      page.text(colItemX, ty, toPdfAscii(subParts).slice(0, 48), { size: 7.6, color: TEXT_MUTED });
    }

    const qtyText = item.unitLabel ? `${item.quantityKg} ${item.unitLabel}(s)` : `${item.quantityKg} kg`;
    page.text(colQtyX, y - 14, qtyText, { size: 8.8, color: TEXT_DARK });
    page.text(colRateX, y - 14, formatRs(item.unitPrice), {
      size: 8.8,
      color: TEXT_DARK,
      align: "right",
    });
    page.text(colTotalX, y - 14, formatRs(item.lineTotal), {
      size: 9,
      bold: true,
      color: TEXT_DARK,
      align: "right",
    });

    y -= rowH;
  });

  // Ensure enough room for totals & payment summary
  if (y < 235) {
    page = new PageCanvas();
    pages.push(page);
    drawHeader(page, true);
    y = page.height - 126;
  }

  y -= 18;

  // Left: Payment details card; Right: Totals card
  const payW = 268;
  const totW = contentW - payW - 16;
  const summaryH = order.paymentPlan === "advance_20" ? 132 : 114;

  page.rectFill(margin, y - summaryH, payW, summaryH, [252, 250, 244]);
  page.rectStroke(margin, y - summaryH, payW, summaryH, [235, 214, 168]);
  page.text(margin + 12, y - 17, "PAYMENT & TRANSACTION SUMMARY", {
    size: 7.5,
    bold: true,
    color: [148, 92, 12],
  });
  let py = y - 33;
  page.text(margin + 12, py, `Method: ${toPdfAscii(order.paymentMethod || "Online").slice(0, 34)}`, {
    size: 8.4,
    bold: true,
    color: TEXT_DARK,
  });
  py -= 13;
  page.text(
    margin + 12,
    py,
    `Plan: ${order.paymentPlan === "advance_20" ? "20% Advance + 80% Balance" : "100% Full Payment (Escrow)"}`,
    { size: 8.1, color: TEXT_MUTED }
  );
  py -= 12;
  if (order.razorpayOrderId) {
    page.text(margin + 12, py, `Razorpay Order: ${toPdfAscii(order.razorpayOrderId)}`, {
      size: 7.6,
      color: TEXT_MUTED,
    });
    py -= 11;
  }
  if (order.razorpayPaymentId) {
    page.text(margin + 12, py, `Payment Ref: ${toPdfAscii(order.razorpayPaymentId)}`, {
      size: 7.6,
      bold: true,
      color: ORCHARD_DARK,
    });
    py -= 11;
  }
  if (order.bankReference) {
    page.text(margin + 12, py, `Bank UTR: ${toPdfAscii(order.bankReference)}`, {
      size: 7.6,
      color: TEXT_MUTED,
    });
    py -= 11;
  }
  if (order.razorpayRefundId) {
    page.text(margin + 12, py, `Refund Ref: ${toPdfAscii(order.razorpayRefundId)}`, {
      size: 7.6,
      color: [168, 38, 38],
    });
    py -= 11;
  }

  // Right Totals box
  const tx = margin + payW + 16;
  page.rectFill(tx, y - summaryH, totW, summaryH, ORCHARD_SOFT);
  page.rectStroke(tx, y - summaryH, totW, summaryH, BORDER_LIGHT);

  let rowY = y - 20;
  page.text(tx + 12, rowY, "Subtotal", { size: 8.8, color: TEXT_MUTED });
  page.text(tx + totW - 12, rowY, formatRs(order.subtotal), {
    size: 8.8,
    color: TEXT_DARK,
    align: "right",
  });
  rowY -= 16;

  page.text(tx + 12, rowY, "Shipping", { size: 8.8, color: TEXT_MUTED });
  page.text(tx + totW - 12, rowY, order.shippingFee === 0 ? "Free" : formatRs(order.shippingFee), {
    size: 8.8,
    color: TEXT_DARK,
    align: "right",
  });
  rowY -= 16;

  if (order.discount > 0) {
    page.text(tx + 12, rowY, "Discount", { size: 8.8, color: ORCHARD_DARK });
    page.text(tx + totW - 12, rowY, `-${formatRs(order.discount)}`, {
      size: 8.8,
      bold: true,
      color: ORCHARD_DARK,
      align: "right",
    });
    rowY -= 16;
  }

  page.line(tx + 10, rowY + 6, tx + totW - 10, rowY + 6, ORCHARD_DARK, 0.9);
  rowY -= 8;
  page.text(tx + 12, rowY, "Grand Total", { size: 10.5, bold: true, color: ORCHARD_DARK });
  page.text(tx + totW - 12, rowY, formatRs(order.totalAmount), {
    size: 10.5,
    bold: true,
    color: ORCHARD_DARK,
    align: "right",
  });

  if (order.paymentPlan === "advance_20") {
    rowY -= 17;
    page.text(tx + 12, rowY, "Paid Now (20%)", { size: 8.4, bold: true, color: ORCHARD_DARK });
    page.text(tx + totW - 12, rowY, formatRs(order.amountPaidNow ?? 0), {
      size: 8.4,
      bold: true,
      color: ORCHARD_DARK,
      align: "right",
    });
    rowY -= 14;
    page.text(tx + 12, rowY, "Balance Due (80%)", { size: 8.2, color: TEXT_MUTED });
    page.text(tx + totW - 12, rowY, formatRs(order.balanceDue ?? 0), {
      size: 8.2,
      color: TEXT_DARK,
      align: "right",
    });
  }

  // Footers on all pages
  pages.forEach((p, idx) => {
    p.line(margin, 58, p.width - margin, 58, BORDER_LIGHT, 0.7);
    p.text(
      margin,
      44,
      "Thank you for buying direct from Indian orchards via Mango Market.",
      { size: 8.2, bold: true, color: ORCHARD_DARK }
    );
    p.text(
      margin,
      32,
      "This is a computer-generated invoice. Fresh produce is covered by escrow & pre-dispatch cancellation guarantee.",
      { size: 7.4, color: TEXT_MUTED }
    );
    p.text(p.width - margin, 32, `Page ${idx + 1} of ${pages.length}`, {
      size: 7.6,
      color: TEXT_MUTED,
      align: "right",
    });
  });

  // Assemble PDF 1.4 document with exact byte offsets
  const objects: string[] = [];
  const addObj = (body: string): number => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = addObj(""); // placeholder 1
  const pagesId = addObj(""); // placeholder 2
  const fontRegularId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const fontBoldId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");

  const pageIds: number[] = [];
  for (const p of pages) {
    const stream = p.buildStream();
    const contentId = addObj(`<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${p.width.toFixed(2)} ${p.height.toFixed(2)}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;

  const chunks: string[] = ["%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"];
  let byteOffset = Buffer.byteLength(chunks[0], "latin1");
  const offsets: number[] = [0];

  for (let i = 0; i < objects.length; i++) {
    offsets.push(byteOffset);
    const entry = `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
    chunks.push(entry);
    byteOffset += Buffer.byteLength(entry, "latin1");
  }

  const xrefStart = byteOffset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  chunks.push(xref);

  return Buffer.from(chunks.join(""), "latin1");
}

export function normalizePhoneNumber(raw: string): { e164: string; waDigits: string } | null {
  const trimmed = String(raw || "").trim();
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return { e164: `+91${digits}`, waDigits: `91${digits}` };
  }
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) {
    return { e164: `+${digits}`, waDigits: digits };
  }
  if (trimmed.startsWith("+") && digits.length >= 8 && digits.length <= 15) {
    return { e164: `+${digits}`, waDigits: digits };
  }
  return null;
}

export function resolveSafePublicOrigin(req: Request): string {
  const configured = process.env.PUBLIC_APP_URL?.trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.origin;
      }
    } catch {
      // fall through
    }
  }
  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const rawHost = forwardedHost || req.headers.get("host") || "";
  const safeHost = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost) ? rawHost : "localhost:3000";
  const forwardedProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto =
    forwardedProto === "https" || (!safeHost.startsWith("localhost") && !safeHost.startsWith("127.0.0.1"))
      ? "https"
      : "http";
  return `${proto}://${safeHost}`;
}
