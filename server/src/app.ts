import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { env } from './config/env';
import { adminRouter } from './routes/admin';
import { authRouter } from './routes/auth';
import { blueprintRouter } from './routes/blueprint';
import { catalogueRouter } from './routes/catalogue';
import { clientRouter } from './routes/client';
import { healthRouter } from './routes/health';
import { meRouter } from './routes/me';
import { roadmapRouter } from './routes/roadmap';
import { verifyRouter } from './routes/verify';

// A browser on the phone itself (Expo web opened from the phone's own
// browser, or any other LAN device) sends an Origin header with the
// computer's LAN IP, e.g. "http://192.168.1.42:8081" — that will never match
// a fixed CORS_ORIGIN value typed into .env. In development only, also
// allow any origin on a private LAN address so testing from a real device
// over Wi-Fi works without editing .env every time the IP changes.
// Native app requests (Expo Go's own fetch calls) send no Origin header at
// all, so they are unaffected by this and always get through.
const PRIVATE_LAN_HOSTNAME = /^(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|192\.168\.\d+\.\d+)$/;

function buildCorsOriginCheck(): (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => void {
  const allowedOrigins = env.CORS_ORIGIN.split(',').map((origin) => origin.trim());

  return (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    if (env.NODE_ENV === 'development') {
      try {
        const hostname = new URL(origin).hostname;
        if (PRIVATE_LAN_HOSTNAME.test(hostname)) {
          callback(null, true);
          return;
        }
      } catch {
        // Malformed Origin header — fall through to reject below.
      }
    }
    callback(new Error(`Origin ${origin} is not allowed by CORS`));
  };
}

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
  app.use(cors({ origin: buildCorsOriginCheck() }));
  app.use(express.json());

  app.use('/api', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api', catalogueRouter);
  app.use('/api/me', meRouter);
  app.use('/api/roadmaps', roadmapRouter);
  app.use('/api/blueprints', blueprintRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/client', clientRouter);
  // Public certificate verification (no login needed).
  app.use('/api/verify', verifyRouter);

  return app;
}
