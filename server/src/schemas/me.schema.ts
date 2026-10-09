import { z } from 'zod';

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(150).optional(),
  bio: z.string().trim().max(1000).nullable().optional(),
  language: z.enum(['en', 'ar']).optional(),
  institutionJoinCode: z.string().trim().min(1).optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(72),
});

export const trackerStatusSchema = z.object({
  status: z.enum(['planned', 'in_progress', 'completed']),
});

export const addTrackerCertSchema = z.object({
  certificationId: z.coerce.number().int().positive(),
});
