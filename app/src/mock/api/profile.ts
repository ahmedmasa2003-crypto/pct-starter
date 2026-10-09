import { apiRequest } from '@/api/client';

import type { User } from '../types';

export interface ProfileUpdate {
  fullName?: string;
  bio?: string | null;
  language?: 'en' | 'ar';
  institutionJoinCode?: string;
}

export async function updateProfile(_current: User, patch: ProfileUpdate): Promise<User> {
  const { user } = await apiRequest<{ user: User }>('/me/profile', {
    method: 'PATCH',
    body: patch,
  });
  return user;
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await apiRequest('/me/password', {
    method: 'PATCH',
    body: { currentPassword, newPassword },
  });
}
