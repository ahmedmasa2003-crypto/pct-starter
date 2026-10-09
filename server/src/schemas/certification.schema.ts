import { z } from 'zod';

export const certificationInputSchema = z.object({
  name: z.string().trim().min(2).max(150),
  provider: z.string().trim().min(1).max(100),
  domainId: z.coerce.number().int().positive(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  studyWeeks: z.coerce.number().int().positive(),
  examUrl: z.string().trim().url(),
  descriptionEn: z.string().trim().default(''),
  descriptionAr: z.string().trim().default(''),
});

export const certificationUpdateSchema = certificationInputSchema.partial();

export const certificationFiltersSchema = z.object({
  search: z.string().trim().optional(),
  domainId: z.coerce.number().int().positive().optional(),
  provider: z.string().trim().optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
});
