import { NextResponse } from "next/server";
import { getVapidPublicKey } from "@/lib/push";

// Public VAPID key — used by the admin panel to subscribe this device.
export async function GET() {
  try {
    const publicKey = await getVapidPublicKey();
    return NextResponse.json({ publicKey });
  } catch {
    return NextResponse.json({ error: "Push unavailable." }, { status: 500 });
  }
}
