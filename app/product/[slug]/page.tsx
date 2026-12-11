import { notFound } from "next/navigation";
import { db, ensureTables } from "@/lib/db";
import { products, productSizes, productAddons } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { seedIfEmpty } from "@/lib/seed";
import { ProductDetail } from "@/components/customer/product-detail";
import { WhatsAppButton } from "@/components/whatsapp-button";
import type { Metadata } from "next";
import { JsonLd, SITE_URL } from "@/components/seo/json-ld";
import { categories } from "@/lib/db/schema";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  await ensureTables();
  const rows = await db.select().from(products).where(eq(products.slug, params.slug));
  if (!rows.length) return { title: "Item not found" };
  const p = rows[0];
  const price = Math.round((p.promoPricePaisa || p.basePricePaisa) / 100);
  const desc = (p.description || `${p.name} from Zupi Fast Food`).slice(0, 160);
  return {
    title: `${p.name} — Rs ${price}`,
    description: `${desc} Order online in Satellite Town, Rawalpindi with FREE delivery — Rs ${price}, cash on delivery.`,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: {
      type: "website",
      title: `${p.name} — Rs ${price} | Zupi Fast Food Rawalpindi`,
      description: `${desc} Order online with FREE delivery in Satellite Town, Rawalpindi.`,
      url: `/product/${p.slug}`,
      images: [{ url: p.imageUrl || "/og-image.jpg", width: 1200, height: 630 }],
    },
  };
}

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  await ensureTables();
  await seedIfEmpty();
  const rows = await db.select().from(products).where(eq(products.slug, params.slug));
  if (!rows.length) notFound();
  const p = rows[0];
  const sizes = await db.select().from(productSizes).where(eq(productSizes.productId, p.id)).orderBy(asc(productSizes.sortOrder));
  const addons = await db.select().from(productAddons).where(eq(productAddons.productId, p.id)).orderBy(asc(productAddons.sortOrder));
  const catRows = p.categoryId ? await db.select().from(categories).where(eq(categories.id, p.categoryId)) : [];
  const cat = catRows[0] || null;
  const priceRupees = Math.round((p.promoPricePaisa || p.basePricePaisa) / 100);
  const inStock = p.isOutOfStock !== 1 && p.isAvailable !== 0;
  return (
    <div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          description: p.description || `${p.name} from Zupi Fast Food`,
          image: p.imageUrl ? [p.imageUrl] : [`${SITE_URL}/og-image.jpg`],
          brand: { "@type": "Brand", name: "Zupi" },
          offers: {
            "@type": "Offer",
            url: `${SITE_URL}/product/${p.slug}`,
            priceCurrency: "PKR",
            price: priceRupees,
            availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            ...(cat ? [{ "@type": "ListItem", position: 2, name: cat.name, item: `${SITE_URL}/category/${cat.slug}` }] : []),
            { "@type": "ListItem", position: cat ? 3 : 2, name: p.name, item: `${SITE_URL}/product/${p.slug}` },
          ],
        }}
      />
      <ProductDetail product={{ id: p.id, name: p.name, slug: p.slug, description: p.description || "", imageUrl: p.imageUrl || "", basePricePaisa: p.basePricePaisa, promoPricePaisa: p.promoPricePaisa, sizes, addons }} />
      <div className="mx-auto max-w-3xl px-4 pb-8 text-center">
        <p className="text-sm text-gray-500">Questions about this item?</p>
        <WhatsAppButton label="Ask on WhatsApp" message={`Assalam-o-Alaikum Zupi! I have a question about ${p.name}.`} className="mt-2" />
      </div>
    </div>
  );
}
