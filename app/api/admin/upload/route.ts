import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

// Stores images as data URLs in DB (Vercel-compatible, no filesystem dependency).
// Also accepts external URLs. Validates type + size.
export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (b.url && typeof b.url === "string") {
    if (!/^https?:\/\//.test(b.url)) return NextResponse.json({ error: "URL must start with http(s)://" }, { status: 400 });
    return NextResponse.json({ ok: true, url: b.url });
  }
  const dataUrl = String(b.dataUrl || "");
  if (!dataUrl.startsWith("data:image/")) return NextResponse.json({ error: "Only image uploads allowed (jpg/png/webp/gif)." }, { status: 400 });
  if (!/^data:image\/(jpeg|png|webp|gif);base64,/.test(dataUrl)) return NextResponse.json({ error: "Unsupported image type." }, { status: 400 });
  if (dataUrl.length > 1_500_000) return NextResponse.json({ error: "Image too large (max ~1MB). Please compress." }, { status: 400 });
  return NextResponse.json({ ok: true, url: dataUrl });
}
