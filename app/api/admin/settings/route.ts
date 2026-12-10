import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getAllSettings, setManySettings } from "@/lib/settings";
import { db, ensureTables } from "@/lib/db";
import { banners } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const settings = await getAllSettings();
  const bannerRows = await db.select().from(banners).orderBy(asc(banners.sortOrder));
  return NextResponse.json({ settings, banners: bannerRows });
}
export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const allowed = ["business_name","tagline","contact_phone","whatsapp_number","currency","free_delivery_title","free_delivery_subtitle","announcement_text","opening_time","closing_time","is_open","layout_preset","mobile_columns","desktop_columns","show_banners","show_deals","show_popular","show_recommended","show_categories","theme_accent","receipt_footer","prep_message","homepage_bg"];
  const map: Record<string, string> = {};
  for (const k of allowed) if (b[k] !== undefined) map[k] = String(b[k]);
  await setManySettings(map);
  if (Array.isArray(b.banners)) {
    await ensureTables();
    await db.delete(banners);
    for (let i = 0; i < b.banners.length; i++) {
      const bn = b.banners[i];
      if (bn.title) await db.insert(banners).values({ title: String(bn.title), subtitle: String(bn.subtitle || ""), imageUrl: String(bn.imageUrl || ""), linkUrl: String(bn.linkUrl || ""), sortOrder: i, isActive: bn.isActive === false ? 0 : 1 });
    }
  }
  return NextResponse.json({ ok: true });
}
