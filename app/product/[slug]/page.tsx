import { notFound } from "next/navigation";
import { db, ensureTables } from "@/lib/db";
import { products, productSizes, productAddons } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { seedIfEmpty } from "@/lib/seed";
import { ProductDetail } from "@/components/customer/product-detail";
import { WhatsAppButton } from "@/components/whatsapp-button";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  await ensureTables();
  await seedIfEmpty();
  const rows = await db.select().from(products).where(eq(products.slug, params.slug));
  if (!rows.length) notFound();
  const p = rows[0];
  const sizes = await db.select().from(productSizes).where(eq(productSizes.productId, p.id)).orderBy(asc(productSizes.sortOrder));
  const addons = await db.select().from(productAddons).where(eq(productAddons.productId, p.id)).orderBy(asc(productAddons.sortOrder));
  return (
    <div>
      <ProductDetail product={{ id: p.id, name: p.name, slug: p.slug, description: p.description || "", imageUrl: p.imageUrl || "", basePricePaisa: p.basePricePaisa, promoPricePaisa: p.promoPricePaisa, sizes, addons }} />
      <div className="mx-auto max-w-3xl px-4 pb-8 text-center">
        <p className="text-sm text-gray-500">Questions about this item?</p>
        <WhatsAppButton label="Ask on WhatsApp" message={`Assalam-o-Alaikum Zupi! I have a question about ${p.name}.`} className="mt-2" />
      </div>
    </div>
  );
}
