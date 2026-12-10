import Link from "next/link";
import { Search, Tag, Star, ChevronRight, Truck, Clock } from "lucide-react";
import { db, ensureTables } from "@/lib/db";
import { categories, products, productSizes, productAddons, deals, dealItems, banners } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { seedIfEmpty } from "@/lib/seed";
import { getAllSettings } from "@/lib/settings";
import { formatPKR } from "@/lib/utils";
import { ProductCard } from "@/components/customer/product-card";
import { WhatsAppButton } from "@/components/whatsapp-button";

export const dynamic = "force-dynamic";

async function load() {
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
  const sizesBy: Record<number, typeof sizes> = {}; for (const s of sizes) (sizesBy[s.productId] ||= []).push(s);
  const addonsBy: Record<number, typeof addons> = {}; for (const a of addons) (addonsBy[a.productId] ||= []).push(a);
  const itemsBy: Record<number, typeof dealItemRows> = {}; for (const d of dealItemRows) (itemsBy[d.dealId] ||= []).push(d);
  return { cats, prods: prods.map(p => ({ ...p, sizes: sizesBy[p.id] || [], addons: addonsBy[p.id] || [] })), dealRows: dealRows.map(d => ({ ...d, items: itemsBy[d.id] || [] })), bannerRows, settings };
}

export default async function HomePage({ searchParams }: { searchParams?: { q?: string } }) {
  const { cats, prods, dealRows, bannerRows, settings } = await load();
  const q = (searchParams?.q || "").toLowerCase().trim();
  const isOpen = settings.is_open !== "0";
  const layout = settings.layout_preset || "standard";
  const mobileCols = settings.mobile_columns || "2";
  const desktopCols = settings.desktop_columns || "4";
  const gridClass = layout === "large" ? "grid-cols-1 sm:grid-cols-2" : layout === "compact" ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" : `grid-cols-${mobileCols} sm:grid-cols-3 lg:grid-cols-${desktopCols}`;
  // Tailwind dynamic classes won't compile — use inline style fallback for grid
  const mobileN = parseInt(mobileCols, 10) || 2;
  const desktopN = parseInt(desktopCols, 10) || 4;

  const filtered = q ? prods.filter(p => p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q)) : prods;
  const popular = prods.filter(p => p.isFeatured === 1).slice(0, 8);
  const recommended = prods.slice(0, 8);
  const activeDeals = dealRows.filter(d => d.isActive === 1);

  return (
    <div style={{ background: settings.homepage_bg || "#FFF8F0" }}>
      {/* Free delivery hero */}
      <section className="mx-auto max-w-6xl px-4 pt-4">
        <div className="relative overflow-hidden rounded-3xl border-2 border-brand-gold/40 bg-gradient-to-br from-brand-ink via-[#1a0505] to-brand-darkred p-6 text-white shadow-2xl shadow-red-950/50 md:p-10">
          <div className="relative z-10 max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gold px-3 py-1 text-[11px] font-black tracking-widest text-brand-ink"><Truck className="h-3.5 w-3.5" /> FREE DELIVERY</span>
            <h1 className="mt-3 text-3xl font-black leading-tight md:text-5xl">
              <span className="bg-gradient-to-r from-brand-gold via-brand-orange to-brand-red bg-clip-text text-transparent">{settings.free_delivery_title}</span>
            </h1>
            <p className="mt-2 text-sm text-white/90 md:text-base">{settings.free_delivery_subtitle}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/menu" className="rounded-full bg-gradient-to-r from-brand-red to-brand-flame px-5 py-3 text-sm font-black text-white shadow-lg ring-2 ring-brand-gold/60 transition active:scale-95">Order Now — Free Delivery</Link>
              <WhatsAppButton label="Contact Us on WhatsApp" message="Assalam-o-Alaikum Zupi! I want to place an order." className="!bg-brand-gold !text-brand-ink shadow" />
            </div>
            <p className="mt-3 flex items-center gap-1 text-xs text-white/80"><Clock className="h-3.5 w-3.5" /> Open {settings.opening_time} – {settings.closing_time} · Cash on Delivery</p>
          </div>
          <div className="pointer-events-none absolute -right-6 -top-6 h-48 w-48 rounded-full bg-brand-flame/25 blur-2xl md:h-72 md:w-72" />
          <div className="pointer-events-none absolute -bottom-10 right-10 h-32 w-32 rounded-full bg-brand-gold/20 blur-2xl" />
          <div className="pointer-events-none absolute right-4 top-4 hidden opacity-90 md:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/zupi-logo.jpeg" alt="" className="h-40 w-40 rounded-3xl object-cover shadow-2xl ring-2 ring-brand-gold/50" />
          </div>
        </div>
        {!isOpen && (
          <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-800">
            We are currently closed. You can browse the menu and place an order — we will confirm when we open. 🕐
          </div>
        )}
      </section>

      {/* Search */}
      <section className="mx-auto max-w-6xl px-4 pt-4">
        <form action="/" method="get" className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input name="q" defaultValue={searchParams?.q || ""} placeholder="Search burgers, shawarma, fries..." className="w-full rounded-full border border-gray-200 bg-white py-3.5 pl-12 pr-4 text-sm shadow-sm outline-none focus:border-brand-red focus:ring-2 focus:ring-red-100" />
        </form>
      </section>

      {/* Banners */}
      {settings.show_banners !== "0" && bannerRows.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-4">
          <div className="grid gap-3 md:grid-cols-2">
            {bannerRows.map(b => (
              <Link key={b.id} href={b.linkUrl || "/menu"} className="group relative overflow-hidden rounded-3xl bg-brand-ink">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.imageUrl || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80"} alt={b.title} className="h-40 w-full object-cover opacity-70 transition group-hover:scale-105 md:h-48" loading="lazy" />
                <div className="absolute inset-0 flex flex-col justify-end p-5">
                  <h2 className="text-lg font-black text-white md:text-xl">{b.title}</h2>
                  <p className="text-xs text-white/80 md:text-sm">{b.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Categories */}
      {settings.show_categories !== "0" && (
        <section className="mx-auto max-w-6xl px-4 pt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-brand-ink">Categories</h2>
            <Link href="/menu" className="flex items-center gap-1 text-sm font-bold text-brand-red">View all <ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
            {cats.map(c => (
              <Link key={c.id} href={`/category/${c.slug}`} className="flex w-24 shrink-0 flex-col items-center gap-2">
                <span className="h-20 w-20 overflow-hidden rounded-full border-4 border-white bg-gray-100 shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.imageUrl || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80"} alt={c.name} className="h-full w-full object-cover" loading="lazy" />
                </span>
                <span className="text-center text-xs font-bold text-brand-ink">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Deals */}
      {settings.show_deals !== "0" && activeDeals.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-black text-brand-ink"><Tag className="h-5 w-5 text-brand-red" /> Today&apos;s Deals</h2>
            <Link href="/deals" className="flex items-center gap-1 text-sm font-bold text-brand-red">All deals <ChevronRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeDeals.slice(0, 3).map(d => {
              const savings = d.originalPricePaisa ? d.originalPricePaisa - d.dealPricePaisa : 0;
              return (
                <Link key={d.id} href="/deals" className="group overflow-hidden rounded-3xl bg-white shadow-sm border border-gray-100">
                  <div className="relative h-36 overflow-hidden bg-gray-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={d.imageUrl || "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=800&q=80"} alt={d.name} className="h-full w-full object-cover transition group-hover:scale-105" loading="lazy" />
                    {savings > 0 && <span className="absolute left-3 top-3 rounded-full bg-green-600 px-2.5 py-1 text-[11px] font-bold text-white">SAVE {formatPKR(savings)}</span>}
                    <span className="absolute bottom-3 right-3 rounded-full bg-white px-3 py-1 text-sm font-black text-brand-red">{formatPKR(d.dealPricePaisa)}</span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-brand-ink">{d.name}</h3>
                    <p className="mt-0.5 line-clamp-2 text-xs text-gray-500">{d.description}</p>
                    <p className="mt-2 text-[11px] font-bold text-green-600">FREE DELIVERY included</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Popular */}
      {settings.show_popular !== "0" && popular.length > 0 && !q && (
        <section className="mx-auto max-w-6xl px-4 pt-6">
          <h2 className="flex items-center gap-2 text-lg font-black text-brand-ink"><Star className="h-5 w-5 text-brand-amber" /> Popular Right Now</h2>
          <div className="mt-3 grid gap-3" style={{ gridTemplateColumns: `repeat(${mobileN}, minmax(0,1fr))` }}>
            {popular.map(p => <ProductCard key={p.id} product={p} layout={layout} />)}
          </div>
        </section>
      )}

      {/* Full menu / search results */}
      <section className="mx-auto max-w-6xl px-4 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-brand-ink">{q ? `Results for "${searchParams?.q}"` : "Full Menu"}</h2>
          <Link href="/menu" className="flex items-center gap-1 text-sm font-bold text-brand-red">Open menu <ChevronRight className="h-4 w-4" /></Link>
        </div>
        {filtered.length === 0 ? (
          <div className="mt-4 rounded-3xl bg-white p-8 text-center shadow-sm">
            <p className="font-bold text-brand-ink">No items found</p>
            <p className="mt-1 text-sm text-gray-500">Try searching for &quot;burger&quot;, &quot;shawarma&quot; or &quot;fries&quot;.</p>
          </div>
        ) : (
          <div className="mt-3 grid gap-3" style={{ gridTemplateColumns: `repeat(${mobileN}, minmax(0,1fr))` }}>
            {filtered.map(p => <ProductCard key={p.id} product={p} layout={layout} />)}
          </div>
        )}
      </section>

      {/* Contact strip */}
      <section className="mx-auto max-w-6xl px-4 pt-8">
        <div className="rounded-3xl bg-brand-ink p-6 text-center text-white md:p-8">
          <h2 className="text-xl font-black">Need help with your order?</h2>
          <p className="mt-1 text-sm text-white/70">Chat with us on WhatsApp — we reply fast!</p>
          <WhatsAppButton label="Contact Us on WhatsApp" message="Assalam-o-Alaikum Zupi! I need help with my order." className="mt-4" />
          <p className="mt-3 text-xs text-white/50">0336 7804302 · Free delivery on every order</p>
        </div>
      </section>
    </div>
  );
}
