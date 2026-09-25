import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { env } from './config/env';
import { authRouter } from './routes/auth';
import { healthRouter } from './routes/health';

// Exported separately from index.ts so tests can import the app and send
// requests to it with Supertest, without opening a real network port.
export function createApp() {
  const app = express();

  // Railway (and most PaaS hosts) put a single reverse proxy in front of the
  // app. Without this, express-rate-limit throws on the X-Forwarded-For
  // header it adds, and req.ip would resolve to the proxy instead of the
  // real client.
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()) }));
  app.use(express.json());

  app.use('/api', healthRouter);
  app.use('/api/auth', authRouter);

  return app;
}
