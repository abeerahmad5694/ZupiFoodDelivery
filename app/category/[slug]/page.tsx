import { notFound } from "next/navigation";
import { db, ensureTables } from "@/lib/db";
import { categories, products, productSizes, productAddons } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { seedIfEmpty } from "@/lib/seed";
import { ProductCard } from "@/components/customer/product-card";
import type { Metadata } from "next";
import { JsonLd, SITE_URL } from "@/components/seo/json-ld";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  await ensureTables();
  const rows = await db.select().from(categories).where(eq(categories.slug, params.slug));
  if (!rows.length) return { title: "Category not found" };
  const c = rows[0];
  return {
    title: `${c.name} — Order Online`,
    description: `${c.name} delivery in Satellite Town, Rawalpindi — order online with FREE delivery on every order. Prices in PKR, cash on delivery from Zupi Fast Food.`,
    alternates: { canonical: `/category/${c.slug}` },
    openGraph: {
      type: "website",
      title: `${c.name} — Order Online | Zupi Fast Food Rawalpindi`,
      description: `${c.name} delivery in Satellite Town, Rawalpindi — free delivery, cash on delivery.`,
      url: `/category/${c.slug}`,
      images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
    },
  };
}

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  await ensureTables();
  await seedIfEmpty();
  const catRows = await db.select().from(categories).where(eq(categories.slug, params.slug));
  if (!catRows.length) notFound();
  const cat = catRows[0];
  const prods = await db.select().from(products).where(eq(products.categoryId, cat.id)).orderBy(asc(products.sortOrder));
  const sizes = await db.select().from(productSizes).orderBy(asc(productSizes.sortOrder));
  const addons = await db.select().from(productAddons).orderBy(asc(productAddons.sortOrder));
  const sizesBy: Record<number, typeof sizes> = {}; for (const s of sizes) (sizesBy[s.productId] ||= []).push(s);
  const addonsBy: Record<number, typeof addons> = {}; for (const a of addons) (addonsBy[a.productId] ||= []).push(a);
  const all = prods.map(p => ({ ...p, sizes: sizesBy[p.id] || [], addons: addonsBy[p.id] || [] }));
  return (
    <div className="mx-auto max-w-6xl px-4 pt-4">
      <h1 className="text-2xl font-black text-brand-ink">{cat.name}</h1>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: cat.name, item: `${SITE_URL}/category/${cat.slug}` },
          ],
        }}
      />
      <p className="text-sm font-bold text-green-600">FREE DELIVERY ON EVERY ORDER</p>
      {all.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white p-8 text-center shadow-sm"><p className="font-bold">No items in this category yet.</p></div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {all.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
