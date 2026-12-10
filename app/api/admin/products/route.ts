import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db, ensureTables } from "@/lib/db";
import { products, productSizes, productAddons } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { slugify, rupeesToPaisa } from "@/lib/utils";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const prods = await db.select().from(products).orderBy(asc(products.sortOrder));
  const sizes = await db.select().from(productSizes).orderBy(asc(productSizes.sortOrder));
  const addons = await db.select().from(productAddons).orderBy(asc(productAddons.sortOrder));
  const byS: Record<number, typeof sizes> = {}; for (const s of sizes) (byS[s.productId] ||= []).push(s);
  const byA: Record<number, typeof addons> = {}; for (const a of addons) (byA[a.productId] ||= []).push(a);
  return NextResponse.json({ products: prods.map(p => ({ ...p, sizes: byS[p.id] || [], addons: byA[p.id] || [] })) });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const b = await req.json().catch(() => ({}));
  const name = String(b.name || "").trim();
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });
  const slug = slugify(name) + "-" + Date.now().toString(36);
  const now = new Date().toISOString();
  const [p] = await db.insert(products).values({
    name, slug, description: String(b.description || ""), imageUrl: String(b.imageUrl || ""),
    categoryId: b.categoryId ? Number(b.categoryId) : null,
    basePricePaisa: rupeesToPaisa(Number(b.basePriceRupees || 0)),
    promoPricePaisa: b.promoPriceRupees ? rupeesToPaisa(Number(b.promoPriceRupees)) : null,
    isAvailable: b.isAvailable === false ? 0 : 1, isFeatured: b.isFeatured ? 1 : 0,
    isOutOfStock: b.isOutOfStock ? 1 : 0, sortOrder: Number(b.sortOrder || 0),
    availableFrom: String(b.availableFrom || ""), availableTo: String(b.availableTo || ""),
    createdAt: now, updatedAt: now,
  }).returning();
  if (Array.isArray(b.sizes)) for (let i = 0; i < b.sizes.length; i++) {
    const s = b.sizes[i];
    if (s.name && Number(s.priceRupees) >= 0) await db.insert(productSizes).values({ productId: p.id, name: String(s.name), pricePaisa: rupeesToPaisa(Number(s.priceRupees)), sortOrder: i });
  }
  if (Array.isArray(b.addons)) for (let i = 0; i < b.addons.length; i++) {
    const a = b.addons[i];
    if (a.name) await db.insert(productAddons).values({ productId: p.id, name: String(a.name), pricePaisa: rupeesToPaisa(Number(a.priceRupees || 0)), sortOrder: i, isAvailable: 1 });
  }
  return NextResponse.json({ ok: true, product: p });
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
  const now = new Date().toISOString();
  await db.update(products).set({
    name, description: String(b.description || ""), imageUrl: String(b.imageUrl || ""),
    categoryId: b.categoryId ? Number(b.categoryId) : null,
    basePricePaisa: rupeesToPaisa(Number(b.basePriceRupees || 0)),
    promoPricePaisa: b.promoPriceRupees ? rupeesToPaisa(Number(b.promoPriceRupees)) : null,
    isAvailable: b.isAvailable === false ? 0 : 1, isFeatured: b.isFeatured ? 1 : 0,
    isOutOfStock: b.isOutOfStock ? 1 : 0, sortOrder: Number(b.sortOrder || 0),
    availableFrom: String(b.availableFrom || ""), availableTo: String(b.availableTo || ""),
    updatedAt: now,
  }).where(eq(products.id, id));
  await db.delete(productSizes).where(eq(productSizes.productId, id));
  await db.delete(productAddons).where(eq(productAddons.productId, id));
  if (Array.isArray(b.sizes)) for (let i = 0; i < b.sizes.length; i++) {
    const s = b.sizes[i];
    if (s.name && Number(s.priceRupees) >= 0) await db.insert(productSizes).values({ productId: id, name: String(s.name), pricePaisa: rupeesToPaisa(Number(s.priceRupees)), sortOrder: i });
  }
  if (Array.isArray(b.addons)) for (let i = 0; i < b.addons.length; i++) {
    const a = b.addons[i];
    if (a.name) await db.insert(productAddons).values({ productId: id, name: String(a.name), pricePaisa: rupeesToPaisa(Number(a.priceRupees || 0)), sortOrder: i, isAvailable: 1 });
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
  await db.delete(productSizes).where(eq(productSizes.productId, id));
  await db.delete(productAddons).where(eq(productAddons.productId, id));
  await db.delete(products).where(eq(products.id, id));
  return NextResponse.json({ ok: true });
}
