import Link from "next/link";
import { db, ensureTables } from "@/lib/db";
import { categories, products, productSizes, productAddons } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { seedIfEmpty } from "@/lib/seed";
import { ProductCard } from "@/components/customer/product-card";
import { SearchBox } from "@/components/customer/search-box";
import { fuzzyFilter } from "@/lib/search";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Menu — Burgers, Shawarma & Fries",
  description:
    "Browse the full Zupi menu with prices in PKR — burgers, shawarma, finger fries, tea, samosas and rolls. Free delivery across Satellite Town, Rawalpindi, cash on delivery.",
  alternates: { canonical: "/menu" },
  openGraph: {
    type: "website",
    title: "Zupi Menu — Burgers, Shawarma & Fries",
    description: "Full Zupi menu with prices in PKR — burgers, shawarma, fries, tea and more. Free delivery in Satellite Town, Rawalpindi.",
    url: "/menu",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

export default async function MenuPage({ searchParams }: { searchParams?: { q?: string; cat?: string } }) {
  await ensureTables();
  await seedIfEmpty();
  const cats = await db.select().from(categories).where(eq(categories.isActive, 1)).orderBy(asc(categories.sortOrder));
  const prods = await db.select().from(products).orderBy(asc(products.sortOrder));
  const sizes = await db.select().from(productSizes).orderBy(asc(productSizes.sortOrder));
  const addons = await db.select().from(productAddons).orderBy(asc(productAddons.sortOrder));
  const sizesBy: Record<number, typeof sizes> = {}; for (const s of sizes) (sizesBy[s.productId] ||= []).push(s);
  const addonsBy: Record<number, typeof addons> = {}; for (const a of addons) (addonsBy[a.productId] ||= []).push(a);
  const all = prods.map(p => ({ ...p, sizes: sizesBy[p.id] || [], addons: addonsBy[p.id] || [] }));
  const q = (searchParams?.q || "").toLowerCase().trim();
  const cat = searchParams?.cat || "";
  let filtered = all;
  if (cat) {
    const c = cats.find(x => x.slug === cat);
    if (c) filtered = filtered.filter(p => p.categoryId === c.id);
  }
  if (q) filtered = fuzzyFilter(filtered, q);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-4">
      <h1 className="text-2xl font-black text-brand-ink">Zupi Menu</h1>
      <p className="text-sm font-bold text-green-600">FREE DELIVERY ON EVERY ORDER</p>
      <div className="mt-3">
        <SearchBox
          items={all.map(p => ({ id: p.id, slug: p.slug, name: p.name, description: p.description, pricePaisa: p.promoPricePaisa || p.basePricePaisa, imageUrl: p.imageUrl }))}
          initialQuery={searchParams?.q || ""}
          actionPath="/menu"
          placeholder="Search food — try 'burger', 'shwarma', 'fres'..."
        />
      </div>
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
        <Link href="/menu" className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${!cat ? "bg-brand-red text-white" : "bg-white text-gray-600 border border-gray-200"}`}>All</Link>
        {cats.map(c => (
          <Link key={c.id} href={`/menu?cat=${c.slug}`} className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold ${cat === c.slug ? "bg-brand-red text-white" : "bg-white text-gray-600 border border-gray-200"}`}>{c.name}</Link>
        ))}
      </div>
      {filtered.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white p-8 text-center shadow-sm"><p className="font-bold">No items found</p></div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
