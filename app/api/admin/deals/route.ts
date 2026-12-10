import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db, ensureTables } from "@/lib/db";
import { deals, dealItems } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { slugify, rupeesToPaisa } from "@/lib/utils";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const rows = await db.select().from(deals).orderBy(asc(deals.sortOrder));
  const items = await db.select().from(dealItems);
  const by: Record<number, typeof items> = {}; for (const i of items) (by[i.dealId] ||= []).push(i);
  return NextResponse.json({ deals: rows.map(d => ({ ...d, items: by[d.id] || [] })) });
}
export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const b = await req.json().catch(() => ({}));
  const name = String(b.name || "").trim();
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });
  const slug = slugify(name) + "-" + Date.now().toString(36);
  const [d] = await db.insert(deals).values({
    name, slug, description: String(b.description || ""), imageUrl: String(b.imageUrl || ""),
    dealPricePaisa: rupeesToPaisa(Number(b.dealPriceRupees || 0)),
    originalPricePaisa: b.originalPriceRupees ? rupeesToPaisa(Number(b.originalPriceRupees)) : null,
    startDate: String(b.startDate || ""), endDate: String(b.endDate || ""),
    isActive: b.isActive === false ? 0 : 1, isFeatured: b.isFeatured ? 1 : 0,
    sortOrder: Number(b.sortOrder || 0), createdAt: new Date().toISOString(),
  }).returning();
  if (Array.isArray(b.items)) for (const it of b.items) {
    if (it.name) await db.insert(dealItems).values({ dealId: d.id, productId: it.productId ? Number(it.productId) : null, name: String(it.name), quantity: Number(it.quantity || 1), unitPricePaisa: rupeesToPaisa(Number(it.unitPriceRupees || 0)) });
  }
  return NextResponse.json({ ok: true, deal: d });
}
export async function PUT(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const b = await req.json().catch(() => ({}));
  const id = Number(b.id);
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const name = String(b.name || "").trim();
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });
  await db.update(deals).set({
    name, description: String(b.description || ""), imageUrl: String(b.imageUrl || ""),
    dealPricePaisa: rupeesToPaisa(Number(b.dealPriceRupees || 0)),
    originalPricePaisa: b.originalPriceRupees ? rupeesToPaisa(Number(b.originalPriceRupees)) : null,
    startDate: String(b.startDate || ""), endDate: String(b.endDate || ""),
    isActive: b.isActive === false ? 0 : 1, isFeatured: b.isFeatured ? 1 : 0,
    sortOrder: Number(b.sortOrder || 0),
  }).where(eq(deals.id, id));
  await db.delete(dealItems).where(eq(dealItems.dealId, id));
  if (Array.isArray(b.items)) for (const it of b.items) {
    if (it.name) await db.insert(dealItems).values({ dealId: id, productId: it.productId ? Number(it.productId) : null, name: String(it.name), quantity: Number(it.quantity || 1), unitPricePaisa: rupeesToPaisa(Number(it.unitPriceRupees || 0)) });
  }
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(dealItems).where(eq(dealItems.dealId, id));
  await db.delete(deals).where(eq(deals.id, id));
  return NextResponse.json({ ok: true });
}
