import { institutions } from '../data/institutions';
import type { User } from '../types';
import { delay } from './delay';

export interface ProfileUpdate {
  fullName?: string;
  bio?: string | null;
  language?: 'en' | 'ar';
  institutionJoinCode?: string;
}

// Demo mode has no server-side user table, so this just merges the patch
// into the user object the caller already holds and hands it back — a real
// `PATCH /me/profile` would persist this and return the updated row.
export async function updateProfile(current: User, patch: ProfileUpdate): Promise<User> {
  await delay();
  const institution = patch.institutionJoinCode
    ? institutions.find((row) => row.joinCode === patch.institutionJoinCode)
    : undefined;

  return {
    ...current,
    fullName: patch.fullName ?? current.fullName,
    bio: patch.bio === undefined ? current.bio : patch.bio,
    language: patch.language ?? current.language,
    institutionId: institution?.id ?? current.institutionId,
  };
}

// Demo mode: always "succeeds" without checking the current password.
export async function changePassword(_currentPassword: string, _newPassword: string): Promise<void> {
  await delay();
}
