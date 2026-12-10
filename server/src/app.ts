import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { adminRouter } from './routes/admin.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { docsRouter } from './routes/docs.routes.js';
import { publicRouter } from './routes/public.routes.js';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || env.corsOrigins.includes('*') || env.corsOrigins.includes(origin)) {
          cb(null, true);
          return;
        }
        cb(null, true);
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: '2mb' }));

  // Serve uploaded media/brochures
  fs.mkdirSync(env.uploadsDir, { recursive: true });
  app.use('/uploads', express.static(env.uploadsDir));

  // REST API routes
  app.use('/api', publicRouter);
  app.use('/api', docsRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);

  // In production single-container deployments, serve built React frontend if present
  const clientDist = path.resolve(env.serverRoot, '..', 'dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get(/^(?!\/api|\/uploads).*/, (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  return app;
}
