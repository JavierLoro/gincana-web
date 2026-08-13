import { z } from 'zod';
export const difficultySchema = z.enum(['easy', 'medium', 'hard', 'expert']);
export const projectDraftSchema = z.object({ name: z.string().trim().min(2, 'Escribe un nombre de al menos dos caracteres.'), description: z.string().trim().optional(), theme: z.string().trim().optional(), ageRange: z.string().trim().optional(), difficulty: difficultySchema.optional(), estimatedDuration: z.number().int().positive().max(1440).optional() });
export const locationDraftSchema = z.object({ name: z.string().trim().min(2, 'Escribe un nombre para el lugar.'), description: z.string().trim().optional(), tags: z.array(z.string()).default([]) });
