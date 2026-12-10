import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db, ensureTables } from "@/lib/db";
import { orders, orderItems } from "@/lib/db/schema";
import { desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const { searchParams } = new URL(req.url);
  const range = searchParams.get("range") || "daily";
  const now = new Date();
  let from = new Date(0).toISOString();
  if (range === "daily") from = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  if (range === "weekly") from = new Date(now.getTime() - 7 * 86400000).toISOString();
  if (range === "monthly") from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const all = await db.select().from(orders).orderBy(desc(orders.createdAt));
  const filtered = all.filter(o => o.createdAt >= from);
  const valid = filtered.filter(o => o.status !== "cancelled");
  const sales = valid.reduce((a, o) => a + o.totalPaisa, 0);
  const avg = valid.length ? Math.round(sales / valid.length) : 0;
  const itemRows = await db.select().from(orderItems);
  const counts: Record<string, { name: string; qty: number; revenue: number }> = {};
  const validIds = new Set(valid.map(o => o.id));
  for (const it of itemRows) {
    if (!validIds.has(it.orderId)) continue;
    counts[it.productName] ||= { name: it.productName, qty: 0, revenue: 0 };
    counts[it.productName].qty += it.quantity;
    counts[it.productName].revenue += it.totalPaisa;
  }
  const best = Object.values(counts).sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  // daily breakdown last 14 days
  const byDay: Record<string, { orders: number; sales: number }> = {};
  for (const o of valid) {
    const d = o.createdAt.slice(0, 10);
    byDay[d] ||= { orders: 0, sales: 0 };
    byDay[d].orders += 1; byDay[d].sales += o.totalPaisa;
  }
  const days = Object.entries(byDay).sort().slice(-14).map(([date, v]) => ({ date, ...v }));
  return NextResponse.json({ range, totalOrders: filtered.length, validOrders: valid.length, sales, avg, cancelled: filtered.filter(o => o.status === "cancelled").length, best, days });
}
