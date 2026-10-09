import { apiRequest } from '@/api/client';

import type { User, UserRole } from '../types';

export interface AuthResult {
  user: User;
  token: string;
}

// Demo accounts seeded by server/scripts/seed.ts — see README.md.
const DEMO_PASSWORD = 'Passw0rd!';
const DEMO_EMAIL_BY_ROLE: Record<UserRole, string> = {
  student: 'student@pct.test',
  admin: 'admin@pct.test',
  client: 'client@pct.test',
};

export async function fakeLogin(email: string, password: string): Promise<AuthResult> {
  return apiRequest<AuthResult>('/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  });
}

export async function fakeLoginAsDemo(role: UserRole): Promise<AuthResult> {
  return fakeLogin(DEMO_EMAIL_BY_ROLE[role], DEMO_PASSWORD);
}

export async function fakeRegister(
  fullName: string,
  email: string,
  password: string,
  institutionJoinCode?: string,
): Promise<AuthResult> {
  await apiRequest<{ user: User }>('/auth/register', {
    method: 'POST',
    body: { fullName, email, password, institutionJoinCode },
    auth: false,
  });
  // The real API follows PROJECT_SPEC.md ("after sign up go to login") and
  // does not return a session on register — log in right after with the
  // same credentials so the app's existing "register signs you in" flow
  // keeps working without touching the register screen itself.
  return fakeLogin(email, password);
}
