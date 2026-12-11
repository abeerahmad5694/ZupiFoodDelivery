import type { MetadataRoute } from "next";
import { db, ensureTables } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { SITE_URL } from "@/components/seo/json-ld";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await ensureTables();
  const [cats, prods] = await Promise.all([
    db.select().from(categories).where(eq(categories.isActive, 1)).orderBy(asc(categories.sortOrder)),
    db.select().from(products).orderBy(asc(products.sortOrder)),
  ]);

  const staticUrls: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}`, changeFrequency: "daily" },
    { url: `${SITE_URL}/menu`, changeFrequency: "daily" },
    { url: `${SITE_URL}/deals`, changeFrequency: "weekly" },
  ];

  const categoryUrls: MetadataRoute.Sitemap = cats.map(c => ({
    url: `${SITE_URL}/category/${c.slug}`,
    changeFrequency: "weekly" as const,
  }));

  // Real last-modified from product updatedAt (not build time)
  const productUrls: MetadataRoute.Sitemap = prods.map(p => ({
    url: `${SITE_URL}/product/${p.slug}`,
    lastModified: new Date(p.updatedAt || p.createdAt),
    changeFrequency: "weekly" as const,
  }));

  return [...staticUrls, ...categoryUrls, ...productUrls];
}
