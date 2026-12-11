import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

function getUrl() {
  const u = process.env.DATABASE_URL;
  if (u && u.trim().length > 0) return u;
  return "file:./local.db";
}

const client = createClient({
  url: getUrl(),
  authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
});

export const db = drizzle(client, { schema });
export { client };

// Ensure tables exist (idempotent) — safe for empty DB on Vercel/Turso
let initPromise: Promise<void> | null = null;
export async function ensureTables() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const stmts = [
      `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, description TEXT DEFAULT '', image_url TEXT DEFAULT '', sort_order INTEGER DEFAULT 0, is_active INTEGER DEFAULT 1, created_at TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, description TEXT DEFAULT '', image_url TEXT DEFAULT '', category_id INTEGER REFERENCES categories(id), base_price_paisa INTEGER NOT NULL DEFAULT 0, promo_price_paisa INTEGER, is_available INTEGER DEFAULT 1, is_featured INTEGER DEFAULT 0, is_out_of_stock INTEGER DEFAULT 0, sort_order INTEGER DEFAULT 0, available_from TEXT DEFAULT '', available_to TEXT DEFAULT '', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS product_sizes (id INTEGER PRIMARY KEY AUTOINCREMENT, product_id INTEGER NOT NULL REFERENCES products(id), name TEXT NOT NULL, price_paisa INTEGER NOT NULL, sort_order INTEGER DEFAULT 0)`,
      `CREATE TABLE IF NOT EXISTS product_addons (id INTEGER PRIMARY KEY AUTOINCREMENT, product_id INTEGER NOT NULL REFERENCES products(id), name TEXT NOT NULL, price_paisa INTEGER NOT NULL DEFAULT 0, sort_order INTEGER DEFAULT 0, is_available INTEGER DEFAULT 1)`,
      `CREATE TABLE IF NOT EXISTS deals (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, description TEXT DEFAULT '', image_url TEXT DEFAULT '', deal_price_paisa INTEGER NOT NULL, original_price_paisa INTEGER, start_date TEXT DEFAULT '', end_date TEXT DEFAULT '', is_active INTEGER DEFAULT 1, is_featured INTEGER DEFAULT 0, sort_order INTEGER DEFAULT 0, created_at TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS deal_items (id INTEGER PRIMARY KEY AUTOINCREMENT, deal_id INTEGER NOT NULL REFERENCES deals(id), product_id INTEGER, name TEXT NOT NULL, quantity INTEGER DEFAULT 1, unit_price_paisa INTEGER DEFAULT 0)`,
      `CREATE TABLE IF NOT EXISTS banners (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, subtitle TEXT DEFAULT '', image_url TEXT DEFAULT '', link_url TEXT DEFAULT '', sort_order INTEGER DEFAULT 0, is_active INTEGER DEFAULT 1)`,
      `CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, order_number TEXT NOT NULL UNIQUE, tracking_ref TEXT NOT NULL UNIQUE, customer_name TEXT DEFAULT '', phone TEXT NOT NULL, address TEXT DEFAULT '', notes TEXT DEFAULT '', latitude REAL, longitude REAL, subtotal_paisa INTEGER NOT NULL, delivery_fee_paisa INTEGER NOT NULL DEFAULT 0, total_paisa INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'received', payment_method TEXT DEFAULT 'Cash on Delivery', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS order_items (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL REFERENCES orders(id), product_id INTEGER, product_name TEXT NOT NULL, size_name TEXT DEFAULT '', extras_json TEXT DEFAULT '[]', quantity INTEGER NOT NULL DEFAULT 1, unit_price_paisa INTEGER NOT NULL, total_paisa INTEGER NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, must_change_password INTEGER DEFAULT 0, created_at TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS push_subscriptions (id INTEGER PRIMARY KEY AUTOINCREMENT, endpoint TEXT NOT NULL UNIQUE, subscription_json TEXT NOT NULL, created_at TEXT NOT NULL)`,
    ];
    for (const s of stmts) await client.execute(s);
  })();
  return initPromise;
}
