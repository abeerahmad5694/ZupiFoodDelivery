import { ensureTables } from "../lib/db";
import { seedIfEmpty } from "../lib/seed";

async function main() {
  await ensureTables();
  await seedIfEmpty();
  console.log("✅ Zupi database initialized and seeded.");
  console.log("   Admin: " + (process.env.ADMIN_USERNAME || "zupi") + " / " + (process.env.ADMIN_PASSWORD || "zupi1122"));
  process.exit(0);
}
main().catch(e => { console.error(e); process.exit(1); });
