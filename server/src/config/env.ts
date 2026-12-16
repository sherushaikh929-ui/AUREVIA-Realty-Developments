import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, '..', '..');

dotenv.config({ path: path.join(serverRoot, '.env') });

export const env = {
  serverRoot,
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  jwtSecret:
    process.env.JWT_SECRET || 'aurevia-local-dev-secret-change-in-production',
  corsOrigins: (process.env.CORS_ORIGIN || 'http://127.0.0.1:5173,http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  adminSeedEmail: process.env.ADMIN_SEED_EMAIL || 'director@aurevia-demo.local',
  adminSeedPassword: process.env.ADMIN_SEED_PASSWORD || 'Aurevia@2026!',
  adminSeedName: process.env.ADMIN_SEED_NAME || 'Aurevia Executive Director',
  sqlitePath:
    process.env.SQLITE_PATH || path.join(serverRoot, 'data', 'aurevia.sqlite'),
  uploadsDir: process.env.UPLOADS_DIR || path.join(serverRoot, 'uploads'),
  notifyWebhookUrl: (process.env.ADMIN_NOTIFY_WEBHOOK_URL || '').trim(),
};
