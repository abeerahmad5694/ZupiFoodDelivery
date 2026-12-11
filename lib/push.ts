import { generateVAPIDKeys, setVapidDetails, sendNotification } from "web-push";
import { db, ensureTables } from "@/lib/db";
import { pushSubscriptions, settings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

/**
 * Free web-push notifications for new orders (Web Push protocol + VAPID).
 * No paid service, no extra setup: VAPID keys are generated once and
 * stored in the settings table.
 */

const VAPID_SUBJECT = "https://zupifastfood.vercel.app"; // site URL (mailto: or https: required by spec)

type VapidKeys = { publicKey: string; privateKey: string };

let cachedKeys: VapidKeys | null = null;

export async function getVapidKeys(): Promise<VapidKeys> {
  if (cachedKeys) return cachedKeys;
  await ensureTables();
  const rows = await db.select().from(settings).where(eq(settings.key, "vapid_keys"));
  let keys: VapidKeys;
  if (rows.length && rows[0].value) {
    try {
      keys = JSON.parse(rows[0].value);
    } catch {
      keys = generateVAPIDKeys();
    }
  } else {
    keys = generateVAPIDKeys();
    await db
      .insert(settings)
      .values({ key: "vapid_keys", value: JSON.stringify(keys) })
      .onConflictDoUpdate({ target: settings.key, set: { value: JSON.stringify(keys) } });
  }
  cachedKeys = keys;
  return keys;
}

export async function getVapidPublicKey(): Promise<string> {
  return (await getVapidKeys()).publicKey;
}

/** Upsert a push subscription (keyed by endpoint). */
export async function saveSubscription(sub: { endpoint: string }): Promise<void> {
  await ensureTables();
  await db
    .insert(pushSubscriptions)
    .values({ endpoint: sub.endpoint, subscriptionJson: JSON.stringify(sub), createdAt: new Date().toISOString() })
    .onConflictDoUpdate({ target: pushSubscriptions.endpoint, set: { subscriptionJson: JSON.stringify(sub) } });
}

export async function removeSubscription(endpoint: string): Promise<void> {
  await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
}

/** Fire a push to every subscribed admin device. Never throws. */
export async function notifyNewOrder(order: {
  orderNumber: string;
  totalPaisa: number;
  phone: string;
  itemCount?: number;
}): Promise<void> {
  try {
    await ensureTables();
    const subs = await db.select().from(pushSubscriptions);
    if (!subs.length) return;
    const keys = await getVapidKeys();
    setVapidDetails(VAPID_SUBJECT, keys.publicKey, keys.privateKey);
    const payload = JSON.stringify({
      title: `New order ${order.orderNumber}`,
      body: `Rs ${Math.round(order.totalPaisa / 100)} · ${order.itemCount ? order.itemCount + " item(s) · " : ""}${order.phone}`,
      url: "/admin/orders",
    });
    const results = await Promise.allSettled(
      subs.map(async (s) => {
        try {
          await sendNotification(JSON.parse(s.subscriptionJson), payload, { timeout: 5000 });
        } catch (err: any) {
          // Gone / invalid subscription — clean it up
          const code = err?.statusCode;
          if (code === 404 || code === 410) await removeSubscription(s.endpoint);
          else throw err;
        }
      })
    );
    // Log unexpected failures but never break order placement
    results.forEach((r) => {
      if (r.status === "rejected") console.error("[push] send failed:", r.reason);
    });
  } catch (e) {
    console.error("[push] notify error:", e);
  }
}
