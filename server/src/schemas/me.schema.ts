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

export const topicToggleSchema = z.object({
  done: z.boolean(),
});

// The credential ID the provider printed on the certificate (e.g. an AWS
// validation number). The link is optional — not every provider has one.
export const proofSubmissionSchema = z.object({
  credentialId: z.string().trim().min(3).max(100),
  credentialUrl: z.string().trim().url().max(500).nullable().optional(),
});

export const addTrackerCertSchema = z.object({
  certificationId: z.coerce.number().int().positive(),
});

// One chosen option per question. choice is null when the student left a
// question unanswered (e.g. the practice exam timer ran out).
export const quizSubmissionSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.number().int().positive(),
        choice: z.number().int().min(0).max(9).nullable(),
      }),
    )
    .max(200),
});
