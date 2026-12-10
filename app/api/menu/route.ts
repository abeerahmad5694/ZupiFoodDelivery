import { NextResponse } from "next/server";
import { db, ensureTables } from "@/lib/db";
import { categories, products, productSizes, productAddons, deals, dealItems, banners } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { seedIfEmpty } from "@/lib/seed";
import { getAllSettings } from "@/lib/settings";

// Always serve live DB data — admin menu changes must appear immediately.
export const dynamic = "force-dynamic";

export async function GET() {
  await ensureTables();
  await seedIfEmpty();
  const [cats, prods, sizes, addons, dealRows, dealItemRows, bannerRows, settings] = await Promise.all([
    db.select().from(categories).where(eq(categories.isActive, 1)).orderBy(asc(categories.sortOrder)),
    db.select().from(products).orderBy(asc(products.sortOrder)),
    db.select().from(productSizes).orderBy(asc(productSizes.sortOrder)),
    db.select().from(productAddons).orderBy(asc(productAddons.sortOrder)),
    db.select().from(deals).orderBy(asc(deals.sortOrder)),
    db.select().from(dealItems),
    db.select().from(banners).where(eq(banners.isActive, 1)).orderBy(asc(banners.sortOrder)),
    getAllSettings(),
  ]);
  const sizesByProduct: Record<number, typeof sizes> = {};
  for (const s of sizes) { (sizesByProduct[s.productId] ||= []).push(s); }
  const addonsByProduct: Record<number, typeof addons> = {};
  for (const a of addons) { (addonsByProduct[a.productId] ||= []).push(a); }
  const itemsByDeal: Record<number, typeof dealItemRows> = {};
  for (const d of dealItemRows) { (itemsByDeal[d.dealId] ||= []).push(d); }
  return NextResponse.json({
    categories: cats,
    products: prods.map(p => ({ ...p, sizes: sizesByProduct[p.id] || [], addons: addonsByProduct[p.id] || [] })),
    deals: dealRows.map(d => ({ ...d, items: itemsByDeal[d.id] || [] })),
    banners: bannerRows,
    settings,
  });
}
