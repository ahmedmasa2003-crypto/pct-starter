import { z } from 'zod';

export const blueprintInputSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  currentRole: z.string().trim().min(1).max(150),
  employer: z.string().trim().min(1).max(150),
  bio: z.string().trim().max(2000).default(''),
  photoUrl: z.string().trim().url().nullable().default(null),
  status: z.enum(['draft', 'published']).default('draft'),
});

export const blueprintUpdateSchema = blueprintInputSchema.partial();
