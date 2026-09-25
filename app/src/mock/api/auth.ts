import { institutions } from '../data/institutions';
import type { User, UserRole } from '../types';
import { delay } from './delay';

// Fixed ids so the same demo persona always maps to the same in-memory
// tracker/saved-roadmap state (see ../state.ts), no matter what fake email
// was typed to reach it.
const DEMO_USER_ID_BY_ROLE: Record<UserRole, number> = {
  student: 1001,
  admin: 2001,
  client: 3001,
};

const DEMO_NAME_BY_ROLE: Record<UserRole, string> = {
  student: 'Demo Student',
  admin: 'Demo Admin',
  client: 'Demo Client',
};

function buildDemoUser(role: UserRole, email: string): User {
  return {
    id: DEMO_USER_ID_BY_ROLE[role],
    fullName: DEMO_NAME_BY_ROLE[role],
    email,
    role,
    bio: null,
    language: 'en',
    institutionId: role === 'student' || role === 'client' ? institutions[0].id : null,
    status: 'active',
  };
}

// Demo mode: any email/password combination succeeds. There is no real
// backend behind this yet — see docs/DECISIONS.md and docs/PROGRESS.md.
export async function fakeLogin(email: string, _password: string, role: UserRole = 'student'): Promise<User> {
  await delay();
  return buildDemoUser(role, email.trim() || 'demo@pct.test');
}

export async function fakeRegister(
  fullName: string,
  email: string,
  _password: string,
  institutionJoinCode?: string,
): Promise<User> {
  await delay();
  const institution = institutionJoinCode
    ? institutions.find((row) => row.joinCode === institutionJoinCode)
    : undefined;
  return {
    id: DEMO_USER_ID_BY_ROLE.student,
    fullName: fullName.trim() || DEMO_NAME_BY_ROLE.student,
    email: email.trim(),
    role: 'student',
    bio: null,
    language: 'en',
    institutionId: institution?.id ?? null,
    status: 'active',
  };
}
