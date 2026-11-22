import { describe, it, expect } from 'vitest';
import {
  projectSchema,
  workExperienceSchema,
  nicheSkillSchema,
  certificationSchema,
} from '@/lib/validations';

describe('Zod Schema Validations', () => {
  it('validates a valid project payload', () => {
    const validProject = {
      title: 'Jetlytics Media Platform',
      slug: 'jetlytics-media',
      tagline: 'High-throughput data analytics and web scraping platform',
      deepDiveMarkdown: '### Architecture Details\n\nDescribing Celery and Redis pipelines in depth.',
      repoUrl: 'https://github.com/rasyad/jetlytics',
      demoUrl: null,
      isFeatured: true,
      isPublished: true,
      skillIds: ['550e8400-e29b-41d4-a716-446655440000'],
      displayOrder: 1,
    };

    const parsed = projectSchema.safeParse(validProject);
    expect(parsed.success).toBe(true);
  });

  it('rejects an invalid project with uppercase slug', () => {
    const invalidProject = {
      title: 'Invalid Slug Project',
      slug: 'Invalid_Slug!',
      tagline: 'High-throughput data analytics and web scraping platform',
      deepDiveMarkdown: '### Architecture Details\n\nDescribing Celery and Redis pipelines in depth.',
    };

    const parsed = projectSchema.safeParse(invalidProject);
    expect(parsed.success).toBe(false);
  });

  it('validates work experience dates correctly', () => {
    const validExp = {
      company: 'Jetsmax Studio',
      role: 'AI Engineer',
      employmentType: 'Contract',
      location: 'Makassar',
      startDate: '2026-03-01',
      endDate: '2026-07-01',
      description: 'Built Celery and FastAPI scraping workers.',
      highlights: ['Feature 1', 'Feature 2'],
    };

    const parsed = workExperienceSchema.safeParse(validExp);
    expect(parsed.success).toBe(true);
  });

  it('rejects invalid date format in work experience', () => {
    const invalidExp = {
      company: 'Jetsmax Studio',
      role: 'AI Engineer',
      employmentType: 'Contract',
      location: 'Makassar',
      startDate: '01/03/2026', // invalid format (expects YYYY-MM-DD)
      description: 'Built Celery and FastAPI scraping workers.',
    };

    const parsed = workExperienceSchema.safeParse(invalidExp);
    expect(parsed.success).toBe(false);
  });

  it('validates niche skill category enum', () => {
    const validSkill = {
      name: 'PyTorch',
      slug: 'pytorch',
      category: 'AI & Machine Learning',
      proficiencyLevel: 'Expert',
    };

    const parsed = nicheSkillSchema.safeParse(validSkill);
    expect(parsed.success).toBe(true);

    const invalidSkill = {
      ...validSkill,
      category: 'NonExistentCategory',
    };

    const parsedInvalid = nicheSkillSchema.safeParse(invalidSkill);
    expect(parsedInvalid.success).toBe(false);
  });
});
