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

// What the app reports when a video / slides lesson is finished. The server
// cannot watch the video, so these are checked as far as they can be:
// a reported watch share must be at least 90%, slides must report the last slide.
export const lessonCompleteSchema = z.object({
  watchedPercent: z.number().min(0).max(100).optional(),
  reachedLastSlide: z.boolean().optional(),
});
