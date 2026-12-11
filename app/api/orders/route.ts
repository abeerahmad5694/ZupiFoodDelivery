import { NextRequest, NextResponse } from "next/server";
import { db, ensureTables } from "@/lib/db";
import { orders, orderItems, products, productSizes, productAddons, deals } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { genOrderNumber, genTrackingRef, rupeesToPaisa } from "@/lib/utils";
import { seedIfEmpty } from "@/lib/seed";
import { notifyNewOrder } from "@/lib/push";

// Rate limit (simple in-memory per IP)
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (arr.length >= 20) return true;
  arr.push(now);
  hits.set(ip, arr);
  return false;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "unknown";
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  await ensureTables();
  await seedIfEmpty();
  const body = await req.json().catch(() => ({}));
  const phone = String(body.phone || "").replace(/\s/g, "");
  if (!phone || phone.length < 10) return NextResponse.json({ error: "A valid phone number is required." }, { status: 400 });
  const itemsInput = Array.isArray(body.items) ? body.items : [];
  if (!itemsInput.length) return NextResponse.json({ error: "Cart is empty." }, { status: 400 });

  // Server-side price calculation — never trust frontend totals
  let subtotal = 0;
  const snapshots: { productId: number | null; productName: string; sizeName: string; extrasJson: string; quantity: number; unitPricePaisa: number; totalPaisa: number }[] = [];

  for (const it of itemsInput) {
    const qty = Math.max(1, Math.min(50, parseInt(String(it.quantity || 1), 10) || 1));
    if (it.dealId) {
      const dRows = await db.select().from(deals).where(eq(deals.id, Number(it.dealId)));
      if (!dRows.length) return NextResponse.json({ error: "Invalid deal in cart." }, { status: 400 });
      const d = dRows[0];
      const unit = d.dealPricePaisa;
      subtotal += unit * qty;
      snapshots.push({ productId: null, productName: d.name, sizeName: "Deal", extrasJson: "[]", quantity: qty, unitPricePaisa: unit, totalPaisa: unit * qty });
      continue;
    }
    const pid = Number(it.productId);
    if (!pid) return NextResponse.json({ error: "Invalid product in cart." }, { status: 400 });
    const pRows = await db.select().from(products).where(eq(products.id, pid));
    if (!pRows.length) return NextResponse.json({ error: "Product not found." }, { status: 400 });
    const p = pRows[0];
    if (p.isOutOfStock === 1 || p.isAvailable === 0) return NextResponse.json({ error: `${p.name} is currently unavailable.` }, { status: 400 });
    let unit = p.promoPricePaisa || p.basePricePaisa;
    let sizeName = "";
    if (it.sizeName) {
      const sRows = await db.select().from(productSizes).where(eq(productSizes.productId, pid));
      const match = sRows.find(s => s.name === String(it.sizeName));
      if (!match) return NextResponse.json({ error: `Invalid size for ${p.name}.` }, { status: 400 });
      unit = match.pricePaisa;
      sizeName = match.name;
    }
    const extrasInput = Array.isArray(it.extras) ? it.extras : [];
    const extrasSnapshot: { name: string; pricePaisa: number }[] = [];
    if (extrasInput.length) {
      const aRows = await db.select().from(productAddons).where(eq(productAddons.productId, pid));
      for (const ex of extrasInput) {
        const match = aRows.find(a => a.name === String(ex.name));
        if (!match) return NextResponse.json({ error: `Invalid extra for ${p.name}.` }, { status: 400 });
        unit += match.pricePaisa;
        extrasSnapshot.push({ name: match.name, pricePaisa: match.pricePaisa });
      }
    }
    subtotal += unit * qty;
    snapshots.push({ productId: pid, productName: p.name, sizeName, extrasJson: JSON.stringify(extrasSnapshot), quantity: qty, unitPricePaisa: unit, totalPaisa: unit * qty });
  }

  const deliveryFee = 0; // FREE delivery always
  const total = subtotal + deliveryFee;
  const now = new Date().toISOString();
  const orderNumber = genOrderNumber();
  const trackingRef = genTrackingRef();

  const lat = body.latitude != null && body.latitude !== "" ? Number(body.latitude) : null;
  const lng = body.longitude != null && body.longitude !== "" ? Number(body.longitude) : null;

  const [order] = await db.insert(orders).values({
    orderNumber, trackingRef,
    customerName: String(body.customerName || "").slice(0, 100),
    phone: phone.slice(0, 30),
    address: String(body.address || "").slice(0, 500),
    notes: String(body.notes || "").slice(0, 500),
    latitude: lat != null && isFinite(lat) ? lat : null,
    longitude: lng != null && isFinite(lng) ? lng : null,
    subtotalPaisa: subtotal, deliveryFeePaisa: deliveryFee, totalPaisa: total,
    status: "received", paymentMethod: "Cash on Delivery",
    createdAt: now, updatedAt: now,
  }).returning();

  for (const s of snapshots) await db.insert(orderItems).values({ orderId: order.id, ...s });

  // Notify subscribed admin devices (free web-push) — bounded so checkout stays fast
  await Promise.race([
    notifyNewOrder({ orderNumber, totalPaisa: total, phone, itemCount: snapshots.length }),
    new Promise((r) => setTimeout(r, 2000)),
  ]);

  return NextResponse.json({ ok: true, orderNumber, trackingRef, totalPaisa: total });
}

export async function GET(req: NextRequest) {
  await ensureTables();
  const { searchParams } = new URL(req.url);
  const phone = (searchParams.get("phone") || "").replace(/\s/g, "");
  const ref = (searchParams.get("ref") || "").trim().toUpperCase();
  if (!phone && !ref) return NextResponse.json({ error: "Provide phone or tracking reference." }, { status: 400 });
  let rows;
  if (ref) {
    rows = await db.select().from(orders).where(eq(orders.trackingRef, ref));
  } else {
    rows = await db.select().from(orders).where(eq(orders.phone, phone)).orderBy(desc(orders.createdAt)).limit(50);
  }
  const out = [];
  for (const o of rows) {
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
    out.push({ ...o, items });
  }
  return NextResponse.json({ orders: out });
}
