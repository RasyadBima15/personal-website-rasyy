import { z } from 'zod';

export const MAX_STATS = 4;

export const statsSchema = z.object({
  cards: z
    .array(
      z.object({
        value: z.string().trim().min(1).max(12),
        label: z.string().trim().min(1).max(40),
        description: z.string().trim().max(80),
      })
    )
    .max(MAX_STATS),
});

export type Stats = z.infer<typeof statsSchema>;

// Shown until the content is saved from the admin panel
export const DEFAULT_STATS: Stats = {
  cards: [
    { value: '5', label: 'Industry Roles', description: 'Government, healthcare & business' },
    { value: '3', label: 'Honors & Awards', description: 'National & university recognition' },
    { value: '4+', label: 'AI Platforms', description: 'Govt & enterprise deployments' },
    { value: '1,200+', label: 'Medical Annotations', description: 'High-precision CV dataset' },
  ],
};
