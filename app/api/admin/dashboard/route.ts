import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db, ensureTables } from "@/lib/db";
import { orders, orderItems } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const all = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(500);
  const todayStr = new Date().toISOString().slice(0, 10);
  const today = all.filter(o => o.createdAt.startsWith(todayStr) && o.status !== "cancelled");
  const salesToday = today.reduce((a, o) => a + o.totalPaisa, 0);
  const pending = all.filter(o => o.status === "received").length;
  const preparing = all.filter(o => o.status === "preparing").length;
  const completed = all.filter(o => o.status === "delivered").length;
  const cancelled = all.filter(o => o.status === "cancelled").length;
  const itemRows = await db.select().from(orderItems);
  const counts: Record<string, { name: string; qty: number; revenue: number }> = {};
  for (const it of itemRows) {
    counts[it.productName] ||= { name: it.productName, qty: 0, revenue: 0 };
    counts[it.productName].qty += it.quantity;
    counts[it.productName].revenue += it.totalPaisa;
  }
  const best = Object.values(counts).sort((a, b) => b.qty - a.qty).slice(0, 8);
  const recent = [];
  for (const o of all.slice(0, 10)) {
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
    recent.push({ ...o, items });
  }
  return NextResponse.json({ stats: { todayOrders: today.length, salesToday, pending, preparing, completed, cancelled, totalOrders: all.length }, best, recent });
}
