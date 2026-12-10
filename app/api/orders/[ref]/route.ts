import { NextRequest, NextResponse } from "next/server";
import { db, ensureTables } from "@/lib/db";
import { orders, orderItems } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET(_req: NextRequest, { params }: { params: { ref: string } }) {
  await ensureTables();
  const ref = params.ref.toUpperCase();
  const rows = await db.select().from(orders).where(eq(orders.trackingRef, ref));
  if (!rows.length) {
    // also try order number
    const byNum = await db.select().from(orders).where(eq(orders.orderNumber, ref));
    if (!byNum.length) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    const o = byNum[0];
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
    return NextResponse.json({ order: { ...o, items } });
  }
  const o = rows[0];
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
  return NextResponse.json({ order: { ...o, items } });
}
