import { seedIfEmpty } from "../lib/seed";
async function main() {
  await seedIfEmpty();
  console.log("✅ Seed complete (idempotent — existing data preserved).");
  process.exit(0);
}
main().catch(e => { console.error(e); process.exit(1); });
