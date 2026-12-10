import { env } from './config/env.js';
import { initDatabase } from './db/database.js';
import { runMigrations } from './db/migrate.js';
import { seedDatabase } from './db/seed.js';
import { createApp } from './app.js';

async function start() {
  const db = await initDatabase();
  await runMigrations(db);
  await seedDatabase(db);

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[aurevia-server] Listening on http://127.0.0.1:${env.port}`);
    console.log(`[aurevia-server] API Docs Explorer: http://127.0.0.1:${env.port}/api/docs`);
    console.log(`[aurevia-server] Database engine: ${db.mode}`);
  });
}

start().catch((err) => {
  console.error('[aurevia-server] Fatal startup error:', err);
  process.exit(1);
});
