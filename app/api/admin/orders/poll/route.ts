import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db, ensureTables } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { desc } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const { searchParams } = new URL(req.url);
  const since = searchParams.get("since") || "";
  const rows = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(50);
  const pending = rows.filter(r => ["received", "confirmed", "preparing", "ready", "out_for_delivery"].includes(r.status)).length;
  const fresh = since ? rows.filter(r => r.createdAt > since) : [];
  return NextResponse.json({ pending, latest: rows[0] || null, freshCount: fresh.length, fresh: fresh.slice(0, 5) });
}
