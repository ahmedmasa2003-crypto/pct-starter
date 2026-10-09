import { apiRequest } from '@/api/client';

import type { User } from '../types';

export interface AuthResult {
  user: User;
  token: string;
}

export async function fakeLogin(email: string, password: string): Promise<AuthResult> {
  return apiRequest<AuthResult>('/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  });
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
