import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { saveSubscription } from "@/lib/push";

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const sub = b.subscription;
  if (!sub || typeof sub.endpoint !== "string" || !sub.endpoint.startsWith("http")) {
    return NextResponse.json({ error: "Invalid subscription." }, { status: 400 });
  }
  try {
    await saveSubscription(sub);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not save subscription." }, { status: 500 });
  }
}
