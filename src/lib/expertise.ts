import { z } from 'zod';

export const MAX_CARDS = 8;

export const expertiseSchema = z.object({
  title: z.string().trim().min(1).max(100),
  intro: z.string().trim().max(300),
  cards: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        description: z.string().trim().max(300),
      })
    )
    .max(MAX_CARDS),
});

export type Expertise = z.infer<typeof expertiseSchema>;

// Shown until the content is saved from the admin panel
export const DEFAULT_EXPERTISE: Expertise = {
  title: 'I Can Help You With',
  intro: 'I build the behind-the-scenes parts of software and add practical AI features that save people time.',
  cards: [
    {
      title: 'AI That Knows Your Data',
      description: 'Assistants that answer questions using your own documents, so people find information without digging through files.',
    },
    {
      title: 'Fast, Reliable Apps',
      description: 'The engine behind your website or app, built to respond quickly, keep data safe, and handle more users as you grow.',
    },
    {
      title: 'Task Automation',
      description: 'Repetitive work like collecting data, sending updates, or running daily reports happens automatically in the background.',
    },
    {
      title: 'Well-Organized Data',
      description: 'Databases set up so your information stays accurate, easy to search, and ready to grow with you.',
    },
  ],
};
