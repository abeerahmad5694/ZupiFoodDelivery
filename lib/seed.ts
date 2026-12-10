import { db, ensureTables } from "./db";
import { settings, categories, products, productSizes, productAddons, deals, dealItems, banners, admins } from "./db/schema";
import { eq } from "drizzle-orm";
import { slugify, rupeesToPaisa } from "./utils";
import { hashPassword } from "./auth";
import { DEFAULT_SETTINGS } from "./settings";

const IMG = {
  burger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80",
  shami: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=80",
  shawarma: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=800&q=80",
  fries: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&q=80",
  tea: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&q=80",
  coffee: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
  samosa: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80",
  roll: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=800&q=80",
  combo: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=800&q=80",
  banner1: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80",
  banner2: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&q=80",
};

// Run the full seed check ONCE per server instance (cold start), not on
// every page request — this was adding ~15 queries to each render.
let seedPromise: Promise<void> | null = null;
export function seedIfEmpty(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch(err => {
      seedPromise = null; // allow retry on next request if it failed
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed() {
  await ensureTables();
  const now = new Date().toISOString();

  // settings
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    const ex = await db.select().from(settings).where(eq(settings.key, k));
    if (!ex.length) await db.insert(settings).values({ key: k, value: v });
  }

  // admin
  const adminUser = process.env.ADMIN_USERNAME || "zupi";
  const adminPass = process.env.ADMIN_PASSWORD || "zupi1122";
  const existingAdmin = await db.select().from(admins).where(eq(admins.username, adminUser));
  if (!existingAdmin.length) {
    const hash = await hashPassword(adminPass);
    const mustChange = adminPass === "zupi1122" ? 1 : 0;
    await db.insert(admins).values({ username: adminUser, passwordHash: hash, mustChangePassword: mustChange, createdAt: now });
  }

  // categories
  const catDefs = [
    { name: "Burgers", image: IMG.burger },
    { name: "Shawarma", image: IMG.shawarma },
    { name: "Finger Fries", image: IMG.fries },
    { name: "Tea & Coffee", image: IMG.tea },
    { name: "Samosa", image: IMG.samosa },
    { name: "Rolls", image: IMG.roll },
    { name: "Deals & Combos", image: IMG.combo },
    { name: "Other Snacks", image: IMG.combo },
  ];
  const catIds: Record<string, number> = {};
  for (let i = 0; i < catDefs.length; i++) {
    const c = catDefs[i];
    const slug = slugify(c.name);
    const ex = await db.select().from(categories).where(eq(categories.slug, slug));
    if (ex.length) { catIds[slug] = ex[0].id; continue; }
    const [row] = await db.insert(categories).values({ name: c.name, slug, description: "", imageUrl: c.image, sortOrder: i, isActive: 1, createdAt: now }).returning();
    catIds[slug] = row.id;
  }

  // products helper
  async function upsertProduct(name: string, catSlug: string, priceRupees: number, opts: { desc?: string; img?: string; featured?: boolean; sizes?: { name: string; price: number }[]; addons?: { name: string; price: number }[]; sort?: number } = {}) {
    const slug = slugify(name);
    const ex = await db.select().from(products).where(eq(products.slug, slug));
    if (ex.length) return ex[0].id;
    const [p] = await db.insert(products).values({
      name, slug, description: opts.desc || "", imageUrl: opts.img || "",
      categoryId: catIds[catSlug] || null,
      basePricePaisa: rupeesToPaisa(priceRupees),
      isAvailable: 1, isFeatured: opts.featured ? 1 : 0, isOutOfStock: 0,
      sortOrder: opts.sort || 0, createdAt: now, updatedAt: now,
    }).returning();
    if (opts.sizes) for (let i = 0; i < opts.sizes.length; i++) await db.insert(productSizes).values({ productId: p.id, name: opts.sizes[i].name, pricePaisa: rupeesToPaisa(opts.sizes[i].price), sortOrder: i });
    if (opts.addons) for (let i = 0; i < opts.addons.length; i++) await db.insert(productAddons).values({ productId: p.id, name: opts.addons[i].name, pricePaisa: rupeesToPaisa(opts.addons[i].price), sortOrder: i, isAvailable: 1 });
    return p.id;
  }

  await upsertProduct("Saada Shami Burger", "burgers", 150, { desc: "Classic shami patty burger with fresh bun and house sauce.", img: IMG.shami, featured: true, sort: 1, addons: [{ name: "Extra Cheese", price: 50 }, { name: "Extra Shami Patty", price: 80 }, { name: "Extra Sauce", price: 20 }] });
  await upsertProduct("Anda Shami Burger", "burgers", 200, { desc: "Shami burger topped with fried egg — a Zupi favourite.", img: IMG.burger, featured: true, sort: 2, addons: [{ name: "Extra Cheese", price: 50 }, { name: "Extra Egg", price: 40 }] });
  await upsertProduct("Regular Shawarma", "shawarma", 150, { desc: "Juicy chicken shawarma wrapped fresh with chutney.", img: IMG.shawarma, featured: true, sort: 1, addons: [{ name: "Extra Chutney", price: 20 }, { name: "Extra Chicken", price: 70 }] });
  await upsertProduct("Special Shawarma", "shawarma", 200, { desc: "Loaded special shawarma with extra chicken and fries inside.", img: IMG.shawarma, featured: true, sort: 2, addons: [{ name: "Extra Cheese", price: 50 }, { name: "Extra Chicken", price: 70 }] });
  await upsertProduct("Finger Fries", "finger-fries", 50, { desc: "Crispy golden finger fries. Choose your size!", img: IMG.fries, featured: true, sort: 1, sizes: [{ name: "Small", price: 50 }, { name: "Medium", price: 100 }, { name: "Large", price: 150 }, { name: "Extra Large", price: 200 }], addons: [{ name: "Cheese Dip", price: 40 }, { name: "Ketchup Dip", price: 20 }] });
  await upsertProduct("Tea", "tea-coffee", 80, { desc: "Freshly brewed doodh patti tea.", img: IMG.tea, sort: 1 });
  await upsertProduct("Coffee", "tea-coffee", 150, { desc: "Hot fresh coffee to go with your snacks.", img: IMG.coffee, sort: 2 });
  await upsertProduct("Single Samosa", "samosa", 20, { desc: "Crispy Punjabi samosa.", img: IMG.samosa, sort: 1 });
  await upsertProduct("Samosa Deal", "samosa", 70, { desc: "4 samosas — perfect for sharing.", img: IMG.samosa, featured: true, sort: 2 });
  await upsertProduct("Small Roll", "rolls", 20, { desc: "Mini roll, big flavour.", img: IMG.roll, sort: 1 });
  await upsertProduct("Regular Roll", "rolls", 50, { desc: "Classic street-style roll.", img: IMG.roll, sort: 2 });
  await upsertProduct("Special Roll", "rolls", 70, { desc: "Special roll with extra filling.", img: IMG.roll, featured: true, sort: 3 });

  // deals
  async function upsertDeal(name: string, price: number, original: number, desc: string, img: string, items: { name: string; qty: number; unit: number }[]) {
    const slug = slugify(name);
    const ex = await db.select().from(deals).where(eq(deals.slug, slug));
    if (ex.length) return;
    const [d] = await db.insert(deals).values({ name, slug, description: desc, imageUrl: img, dealPricePaisa: rupeesToPaisa(price), originalPricePaisa: rupeesToPaisa(original), isActive: 1, isFeatured: 1, sortOrder: 0, createdAt: now }).returning();
    for (const it of items) await db.insert(dealItems).values({ dealId: d.id, name: it.name, quantity: it.qty, unitPricePaisa: rupeesToPaisa(it.unit) });
  }
  await upsertDeal("Burger Combo Deal", 350, 450, "Anda Shami Burger + Finger Fries (Medium) + Tea. Sample deal — edit in admin.", IMG.combo, [{ name: "Anda Shami Burger", qty: 1, unit: 200 }, { name: "Finger Fries (Medium)", qty: 1, unit: 100 }, { name: "Tea", qty: 1, unit: 80 }]);
  await upsertDeal("Shawarma Feast Deal", 400, 500, "Special Shawarma + Regular Shawarma + Fries (Large). Sample deal — edit in admin.", IMG.combo, [{ name: "Special Shawarma", qty: 1, unit: 200 }, { name: "Regular Shawarma", qty: 1, unit: 150 }, { name: "Finger Fries (Large)", qty: 1, unit: 150 }]);
  await upsertDeal("Tea & Snack Deal", 150, 200, "Tea + Samosa Deal. Sample deal — edit in admin.", IMG.tea, [{ name: "Tea", qty: 1, unit: 80 }, { name: "Samosa Deal", qty: 1, unit: 70 }]);

  // banners
  const existingBanners = await db.select().from(banners);
  if (!existingBanners.length) {
    await db.insert(banners).values([
      { title: "FREE DELIVERY ON EVERY ORDER", subtitle: "Your favourite snacks, delivered free! No delivery charges. Ever!", imageUrl: IMG.banner1, linkUrl: "/menu", sortOrder: 1, isActive: 1 },
      { title: "Today's Deals & Combos", subtitle: "Save big with our combo deals — fresh and fast.", imageUrl: IMG.banner2, linkUrl: "/deals", sortOrder: 2, isActive: 1 },
    ]);
  }
}
