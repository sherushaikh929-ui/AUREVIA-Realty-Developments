import { initDatabase } from './database.js';
import { runMigrations } from './migrate.js';
import { seedDatabase } from './seed.js';

async function main() {
  const db = await initDatabase();
  await runMigrations(db);
  await seedDatabase(db);
  console.log(`[seed] Completed cleanly using ${db.mode}`);
  await db.close();
}

main().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
