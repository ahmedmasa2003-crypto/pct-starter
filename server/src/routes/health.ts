import { Router } from 'express';

export const healthRouter = Router();

// GET /api/health — lets anyone (uptime monitors, the app on startup) confirm
// the API process is up. No auth, no database call, so it never lies about
// the server being reachable.
healthRouter.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});
