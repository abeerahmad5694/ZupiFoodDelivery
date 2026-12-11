import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db, ensureTables } from "@/lib/db";
import { orders, orderItems } from "@/lib/db/schema";

// Truncate all orders (order history) back to zero.
export async function POST() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  try {
    await db.delete(orderItems);
    await db.delete(orders);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[orders/reset]", e);
    return NextResponse.json({ error: "Could not reset orders." }, { status: 500 });
  }
}
