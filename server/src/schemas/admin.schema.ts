import { z } from 'zod';

export const adminCreateUserSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(72),
  role: z.enum(['student', 'admin', 'client']),
  institutionId: z.coerce.number().int().positive().nullable().optional(),
});

export const adminUpdateUserSchema = z.object({
  fullName: z.string().trim().min(2).max(150).optional(),
  role: z.enum(['student', 'admin', 'client']).optional(),
  institutionId: z.coerce.number().int().positive().nullable().optional(),
});

// Shown to the student so they know what to fix before sending proof again.
export const reviewRejectSchema = z.object({
  reason: z.string().trim().min(3).max(500),
});
