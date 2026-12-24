import { z } from 'zod';

export const contactSchema = z.object({
  // Empty hides the email everywhere on the public site
  email: z.union([z.literal(''), z.string().trim().email('Enter a valid email address').max(200)]),
  seoTitle: z.string().trim().min(1, 'Site title is required').max(100, 'Site title is too long'),
  seoDescription: z.string().trim().min(1, 'Site description is required').max(300, 'Site description is too long'),
});

export type Contact = z.infer<typeof contactSchema>;

// Shown until the settings are saved from the admin panel
export const DEFAULT_CONTACT: Contact = {
  email: 'rasyadbimasatya04@gmail.com',
  seoTitle: 'Rasyad Bimasatya — Backend & AI Engineer',
  seoDescription:
    'Personal portfolio of Rasyad Bimasatya. Specializing in High-Throughput Backends, LLM Evaluation Pipelines, RAG Architectures, and Asynchronous Systems.',
};
