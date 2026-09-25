import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { env } from './config/env';
import { healthRouter } from './routes/health';

// Exported separately from index.ts so tests can import the app and send
// requests to it with Supertest, without opening a real network port.
export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()) }));
  app.use(express.json());

  app.use('/api', healthRouter);

  return app;
}
