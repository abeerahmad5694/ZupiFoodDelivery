import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db, ensureTables } from "@/lib/db";
import { orders, orderItems } from "@/lib/db/schema";
import { eq, desc, like, and, gte, lte } from "drizzle-orm";

const VALID = ["received", "confirmed", "preparing", "ready", "out_for_delivery", "delivered", "cancelled"];

export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "";
  const q = searchParams.get("q") || "";
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";
  let rows = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(200);
  if (status) rows = rows.filter(r => r.status === status);
  if (q) {
    const needle = q.toLowerCase();
    rows = rows.filter(r => r.orderNumber.toLowerCase().includes(needle) || r.phone.includes(needle) || (r.customerName || "").toLowerCase().includes(needle) || r.trackingRef.toLowerCase().includes(needle));
  }
  if (from) rows = rows.filter(r => r.createdAt >= from);
  if (to) rows = rows.filter(r => r.createdAt <= to + "T23:59:59");
  const out = [];
  for (const o of rows) {
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
    out.push({ ...o, items });
  }
  return NextResponse.json({ orders: out });
}

export async function PUT(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const b = await req.json().catch(() => ({}));
  const id = Number(b.id);
  const status = String(b.status || "");
  if (!id || !VALID.includes(status)) return NextResponse.json({ error: "Invalid id or status" }, { status: 400 });
  await db.update(orders).set({ status, updatedAt: new Date().toISOString() }).where(eq(orders.id, id));
  return NextResponse.json({ ok: true });
}
