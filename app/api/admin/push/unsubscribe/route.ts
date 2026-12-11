import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { removeSubscription } from "@/lib/push";

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const endpoint = String(b.endpoint || "");
  if (endpoint) await removeSubscription(endpoint);
  return NextResponse.json({ ok: true });
}
