import { db, ensureTables } from "./db";
import { settings } from "./db/schema";
import { eq } from "drizzle-orm";

export const DEFAULT_SETTINGS: Record<string, string> = {
  business_name: "Zupi",
  tagline: "Your favourite snacks, delivered free!",
  contact_phone: "0336 7804302",
  whatsapp_number: "923367804302",
  currency: "PKR",
  free_delivery_title: "FREE DELIVERY ON EVERY ORDER",
  free_delivery_subtitle: "Your favourite snacks, delivered free! No delivery charges. Ever!",
  announcement_text: "FREE DELIVERY on every order — no delivery charges, ever!",
  opening_time: "11:00",
  closing_time: "23:00",
  is_open: "1",
  layout_preset: "standard",
  mobile_columns: "2",
  desktop_columns: "4",
  show_banners: "1",
  show_deals: "1",
  show_popular: "1",
  show_recommended: "1",
  show_categories: "1",
  theme_accent: "#E11D2E",
  receipt_footer: "Thank you for ordering from Zupi! Free delivery always.",
  prep_message: "Your order is being prepared fresh.",
  homepage_bg: "#FFF8F0",
};

export async function getAllSettings(): Promise<Record<string, string>> {
  await ensureTables();
  const rows = await db.select().from(settings);
  const out: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) out[r.key] = r.value;
  return out;
}
export async function getSetting(key: string): Promise<string> {
  const all = await getAllSettings();
  return all[key] ?? DEFAULT_SETTINGS[key] ?? "";
}
export async function setSetting(key: string, value: string) {
  await ensureTables();
  const existing = await db.select().from(settings).where(eq(settings.key, key));
  if (existing.length) await db.update(settings).set({ value }).where(eq(settings.key, key));
  else await db.insert(settings).values({ key, value });
}
export async function setManySettings(map: Record<string, string>) {
  for (const [k, v] of Object.entries(map)) await setSetting(k, v);
}
