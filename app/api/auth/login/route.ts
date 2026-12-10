import { NextRequest, NextResponse } from "next/server";
import { findAdminByUsername, verifyPassword, createSession } from "@/lib/auth";
import { seedIfEmpty } from "@/lib/seed";

export async function POST(req: NextRequest) {
  await seedIfEmpty();
  const body = await req.json().catch(() => ({}));
  const username = String(body.username || "").trim();
  const password = String(body.password || "");
  if (!username || !password) return NextResponse.json({ error: "Username and password required" }, { status: 400 });
  const admin = await findAdminByUsername(username);
  if (!admin) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  const ok = await verifyPassword(password, admin.passwordHash);
  if (!ok) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  await createSession(admin.id, admin.username);
  return NextResponse.json({ ok: true, mustChangePassword: admin.mustChangePassword === 1 });
}
