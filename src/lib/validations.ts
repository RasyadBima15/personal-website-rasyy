import { z } from 'zod';

// Uploaded images are stored as site-relative /api/media/ paths
const imageUrlSchema = z.union([z.string().url(), z.string().startsWith('/api/media/')]);

export const nicheSkillSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  category: z.enum(['AI & Machine Learning', 'Backend & APIs', 'Data Engineering', 'DevOps & Cloud', 'Languages']),
  proficiencyLevel: z.enum(['Expert', 'Proficient', 'Familiar']),
  displayOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export const workExperienceSchema = z.object({
  id: z.string().uuid().optional(),
  company: z.string().min(2).max(150),
  role: z.string().min(2).max(150),
  employmentType: z.enum(['Full-time', 'Internship', 'Contract', 'Part-time']),
  location: z.string().min(2).max(100),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD').nullable().optional(),
  isCurrent: z.boolean().default(false),
  description: z.string().min(10),
  highlights: z.array(z.string()).default([]),
  skillIds: z.array(z.string().uuid()).default([]),
  imageUrls: z.array(imageUrlSchema).max(5).default([]),
  displayOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export const projectSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(3).max(200),
  slug: z.string().min(2).max(200).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  tagline: z.string().min(10).max(300),
  deepDiveMarkdown: z.string().min(20),
  architectureImageUrl: imageUrlSchema.nullable().optional(),
  repoUrl: z.string().url().nullable().optional(),
  demoUrl: z.string().url().nullable().optional(),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  completionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  skillIds: z.array(z.string().uuid()).default([]),
  experienceId: z.string().uuid().nullable().optional(),
  displayOrder: z.number().int().default(0),
});

export const educationSchema = z.object({
  id: z.string().uuid().optional(),
  institution: z.string().min(2).max(200),
  degree: z.string().min(2).max(150),
  fieldOfStudy: z.string().min(2).max(150),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  gpa: z.string().max(20).nullable().optional(),
  activities: z.string().nullable().optional(),
  displayOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export const certificationSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2).max(200),
  issuer: z.string().min(2).max(150),
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  credentialId: z.string().max(150).nullable().optional(),
  credentialUrl: z.string().url().nullable().optional(),
  certificateImageUrl: imageUrlSchema.nullable().optional(),
  skillIds: z.array(z.string().uuid()).default([]),
  displayOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export const honorsAwardSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(2).max(200),
  issuer: z.string().min(2).max(150),
  dateAwarded: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  description: z.string().nullable().optional(),
  imageUrls: z.array(imageUrlSchema).max(5).default([]),
  displayOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export const languageSchema = z.object({
  id: z.string().uuid().optional(),
  language: z.string().min(2).max(100),
  proficiency: z.string().min(2).max(50),
  displayOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});

export const organizationSchema = z.object({
  id: z.string().uuid().optional(),
  organization: z.string().min(2).max(200),
  role: z.string().min(2).max(150),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  description: z.string().nullable().optional(),
  imageUrls: z.array(imageUrlSchema).max(5).default([]),
  displayOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
});
