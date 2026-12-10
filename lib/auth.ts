import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { db, ensureTables } from "./db";
import { admins } from "./db/schema";
import { eq } from "drizzle-orm";

function secret() {
  const s = process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "zupi-dev-secret-change-in-production";
  return new TextEncoder().encode(s);
}
export const COOKIE_NAME = "zupi_admin_session";

export async function hashPassword(pw: string) { return bcrypt.hash(pw, 12); }
export async function verifyPassword(pw: string, hash: string) { return bcrypt.compare(pw, hash); }

export async function createSession(adminId: number, username: string) {
  const token = await new SignJWT({ adminId, username })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(secret());
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return token;
}
export function clearSession() {
  cookies().set(COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
}
export async function getSession() {
  try {
    const token = cookies().get(COOKIE_NAME)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret());
    return payload as { adminId: number; username: string };
  } catch { return null; }
}
export async function requireAdmin() {
  const s = await getSession();
  if (!s) return null;
  await ensureTables();
  const rows = await db.select().from(admins).where(eq(admins.id, s.adminId));
  if (!rows.length) return null;
  return rows[0];
}
export async function findAdminByUsername(username: string) {
  await ensureTables();
  const rows = await db.select().from(admins).where(eq(admins.username, username));
  return rows[0] || null;
}
