import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url") || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  try {
    const qr = await QRCode.toDataURL(url, { width: 512, margin: 2, color: { dark: "#141414", light: "#ffffff" } });
    return NextResponse.json({ qr, url });
  } catch {
    return NextResponse.json({ error: "Could not generate QR" }, { status: 500 });
  }
}
