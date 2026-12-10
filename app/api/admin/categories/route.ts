import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { db, ensureTables } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";
import { slugify } from "@/lib/utils";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const rows = await db.select().from(categories).orderBy(asc(categories.sortOrder));
  return NextResponse.json({ categories: rows });
}
export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const b = await req.json().catch(() => ({}));
  const name = String(b.name || "").trim();
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });
  const slug = slugify(name);
  const ex = await db.select().from(categories).where(eq(categories.slug, slug));
  if (ex.length) return NextResponse.json({ error: "Category already exists" }, { status: 400 });
  const [row] = await db.insert(categories).values({ name, slug, description: String(b.description || ""), imageUrl: String(b.imageUrl || ""), sortOrder: Number(b.sortOrder || 0), isActive: b.isActive === false ? 0 : 1, createdAt: new Date().toISOString() }).returning();
  return NextResponse.json({ ok: true, category: row });
}
export async function PUT(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const b = await req.json().catch(() => ({}));
  const id = Number(b.id);
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const name = String(b.name || "").trim();
  if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });
  await db.update(categories).set({ name, description: String(b.description || ""), imageUrl: String(b.imageUrl || ""), sortOrder: Number(b.sortOrder || 0), isActive: b.isActive === false ? 0 : 1 }).where(eq(categories.id, id));
  return NextResponse.json({ ok: true });
}
export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await ensureTables();
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.delete(categories).where(eq(categories.id, id));
  return NextResponse.json({ ok: true });
}
