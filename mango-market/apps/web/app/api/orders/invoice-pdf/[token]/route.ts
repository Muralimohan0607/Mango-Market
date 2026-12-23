import { NextResponse } from "next/server";
import { getStoredInvoicePdf } from "@/lib/server/invoice-pdf";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  if (!token || !/^[a-f0-9]{32}$/.test(token)) {
    return NextResponse.json({ error: "Invalid PDF bill link." }, { status: 400 });
  }

  const stored = getStoredInvoicePdf(token);
  if (!stored) {
    return NextResponse.json(
      { error: "PDF bill link has expired or was not found." },
      { status: 404 }
    );
  }

  return new NextResponse(new Uint8Array(stored.buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${stored.filename}"`,
      "Content-Length": String(stored.buffer.length),
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
