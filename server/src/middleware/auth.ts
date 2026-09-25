import type { NextFunction, Request, Response } from 'express';

import { verifyToken } from '../utils/jwt';
import type { UserRole } from '../repositories/user.repository';

export interface AuthenticatedRequest extends Request {
  user?: { id: number; role: UserRole };
}

export function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid Authorization header' });
    return;
  }

  const token = header.slice('Bearer '.length);
  try {
    const payload = verifyToken(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}
