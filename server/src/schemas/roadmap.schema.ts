import { z } from 'zod';

export const roadmapStepInputSchema = z.object({
  certificationId: z.coerce.number().int().positive(),
  noteEn: z.string().trim().max(500).default(''),
  noteAr: z.string().trim().max(500).default(''),
});

export const stepDirectionSchema = z.object({
  direction: z.enum(['up', 'down']),
});
