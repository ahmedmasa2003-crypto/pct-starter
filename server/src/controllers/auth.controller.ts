import type { Request, Response } from 'express';

import type { AuthenticatedRequest } from '../middleware/auth';
import * as institutionRepository from '../repositories/institution.repository';
import * as userRepository from '../repositories/user.repository';
import type { UserRecord } from '../repositories/user.repository';
import { loginSchema, registerSchema } from '../schemas/auth.schema';
import { signToken } from '../utils/jwt';
import { comparePassword, hashPassword } from '../utils/password';

function toPublicUser(user: UserRecord) {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    bio: user.bio,
    language: user.language,
    institutionId: user.institution_id,
    status: user.status,
  };
}

const GENERIC_LOGIN_ERROR = 'Email or password is incorrect';

export async function register(req: Request, res: Response): Promise<void> {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const { fullName, email, password, institutionJoinCode } = parsed.data;

  const existing = await userRepository.findByEmail(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }

  let institutionId: number | null = null;
  if (institutionJoinCode) {
    const institution = await institutionRepository.findByJoinCode(institutionJoinCode);
    if (!institution) {
      res.status(400).json({ error: 'Invalid institution join code' });
      return;
    }
    institutionId = institution.id;
  }

  const passwordHash = await hashPassword(password);
  const user = await userRepository.create({ fullName, email, passwordHash, institutionId });

  res.status(201).json({ user: toPublicUser(user) });
}

export async function login(req: Request, res: Response): Promise<void> {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const { email, password } = parsed.data;

  const user = await userRepository.findByEmail(email);
  if (!user) {
    res.status(401).json({ error: GENERIC_LOGIN_ERROR });
    return;
  }

  const passwordMatches = await comparePassword(password, user.password_hash);
  if (!passwordMatches) {
    res.status(401).json({ error: GENERIC_LOGIN_ERROR });
    return;
  }

  if (user.status === 'suspended') {
    res.status(403).json({ error: 'This account has been suspended' });
    return;
  }

  const token = signToken({ sub: user.id, role: user.role });
  res.status(200).json({ token, user: toPublicUser(user) });
}

export async function me(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }

  const user = await userRepository.findById(req.user.id);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.status(200).json({ user: toPublicUser(user) });
}
