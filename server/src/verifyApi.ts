import { createApp } from './app.js';
import { env } from './config/env.js';
import { initDatabase } from './db/database.js';
import { runMigrations } from './db/migrate.js';
import { seedDatabase } from './db/seed.js';

async function verify() {
  const db = await initDatabase();
  await runMigrations(db);
  await seedDatabase(db);

  const app = createApp();
  const server = app.listen(0, '127.0.0.1');

  await new Promise<void>((resolve) => server.once('listening', resolve));
  const addr = server.address();
  if (!addr || typeof addr === 'string') {
    throw new Error('Failed to bind ephemeral port');
  }
  const base = `http://127.0.0.1:${addr.port}`;

  try {
    const health = await (await fetch(`${base}/api/health`)).json();
    const projs = await (await fetch(`${base}/api/projects`)).json();
    const stats = await (await fetch(`${base}/api/statistics`)).json();
    const docsRes = await fetch(`${base}/api/docs`);
    const unauthAdmin = await fetch(`${base}/api/admin/enquiries`);

    const enqRes = await fetch(`${base}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'API Smoke Test',
        mobile: '+91 98200 11223',
        email: 'smoke@test.example',
        currentCity: 'Mumbai',
        interestedProjectName: 'AUREVIA CELESTIA',
        preferredLocation: 'Mumbai',
        configuration: '4 BHK Sky Suite',
        budgetRange: '₹10 Cr – ₹18 Cr',
        purchasePurpose: 'Self-Use',
        purchaseTimeline: '3-6 Months',
        financingPreference: 'Self-Funded',
        privacyConsent: true,
        source: 'API Verification',
      }),
    });
    const enqJson = (await enqRes.json()) as { referenceId: string };

    const loginRes = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: env.adminSeedEmail,
        password: env.adminSeedPassword,
      }),
    });
    const loginJson = (await loginRes.json()) as { token: string };

    const adminEnqRes = await fetch(`${base}/api/admin/enquiries`, {
      headers: { Authorization: `Bearer ${loginJson.token}` },
    });
    const adminEnq = (await adminEnqRes.json()) as Array<{ id: string }>;

    const spaRes = await fetch(`${base}/`);

    if (enqJson.referenceId) {
      await db.execute('DELETE FROM enquiries WHERE id = $1', [enqJson.referenceId]);
    }

    console.log('HEALTH:', health.status, health.database);
    console.log('PROJECTS:', projs.length, 'STATS:', stats.length, 'DOCS_HTTP:', docsRes.status);
    console.log('UNAUTH_ADMIN_HTTP:', unauthAdmin.status);
    console.log('ENQUIRY_CREATED:', enqRes.status, enqJson.referenceId);
    console.log('LOGIN_HTTP:', loginRes.status, 'TOKEN_OK:', Boolean(loginJson.token));
    console.log(
      'ADMIN_ENQUIRIES_COUNT:',
      adminEnq.length,
      'HAS_NEW:',
      adminEnq.some((e) => e.id === enqJson.referenceId),
    );
    console.log('SPA_HTTP:', spaRes.status);
  } finally {
    server.closeAllConnections();
    server.close();
    await db.close();
  }
}

verify().catch((err) => {
  console.error('VERIFY_FAILED:', err);
  process.exit(1);
});
