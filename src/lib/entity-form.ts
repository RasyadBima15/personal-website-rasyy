import type { ZodTypeAny } from 'zod';
import { maxFeatureImages, readStory } from './project-story';
import * as schemas from './validations';

export const ENTITY_SCHEMAS: Record<string, ZodTypeAny> = {
  projects: schemas.projectSchema,
  experiences: schemas.workExperienceSchema,
  skills: schemas.nicheSkillSchema,
  certifications: schemas.certificationSchema,
  education: schemas.educationSchema,
  awards: schemas.honorsAwardSchema,
  languages: schemas.languageSchema,
  organizations: schemas.organizationSchema,
};

export const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/** Starting values for the "Add" form. Optional values must be null, because an empty string is not a valid date or URL. */
export function newEntityItem(displayOrder: number) {
  return {
    title: '',
    name: '',
    slug: '',
    company: '',
    role: '',
    employmentType: 'Full-time',
    location: 'Makassar, Indonesia',
    institution: '',
    degree: '',
    fieldOfStudy: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: null,
    isCurrent: false,
    isFeatured: false,
    completionDate: null,
    repoUrl: null,
    demoUrl: null,
    experienceId: null,
    tagline: '',
    deepDiveMarkdown: '### Project Overview\n\nDetail the architecture and production metrics here.',
    category: 'Backend & APIs',
    proficiencyLevel: 'Proficient',
    language: '',
    proficiency: 'Native',
    organization: '',
    issuer: '',
    description: '',
    highlights: [] as string[],
    skillIds: [] as string[],
    displayOrder,
    isPublished: true,
    architectureImageUrl: null,
    story: readStory({}),
    certificateImageUrl: null,
    imageUrls: [] as string[],
  };
}

/**
 * Readable problems with a form, or an empty list. Checked in the browser because
 * production builds hide the message of errors thrown by Server Actions.
 */
export function entityProblems(entitySlug: string, item: any, others: any[] = []): string[] {
  const result = ENTITY_SCHEMAS[entitySlug].safeParse(item);
  const problems = result.success
    ? []
    : result.error.issues.map((issue) => {
        // Story fields are nested, so name the field itself
        const field = String((issue.path[0] === 'story' ? issue.path[1] : issue.path[0]) ?? 'form').replace(/([A-Z])/g, ' $1').toLowerCase();
        return `${field.charAt(0).toUpperCase()}${field.slice(1)}: ${issue.message}`;
      });

  if (entitySlug === 'experiences' && !item.endDate && !item.isCurrent) {
    problems.push('End date: fill it in, or tick "I currently work here"');
  }
  const featureCount = item.story?.features?.length ?? 0;
  if (entitySlug === 'projects' && !item.story?.isMobileApp && featureCount > maxFeatureImages({})) {
    problems.push(`Features: only mobile app projects can have more than ${maxFeatureImages({})} images`);
  }
  if (item.endDate && item.startDate && item.endDate < item.startDate) {
    problems.push('End date: must be after the start date');
  }
  if (item.slug && others.some((other) => other.id !== item.id && other.slug === item.slug)) {
    problems.push(`Slug: "${item.slug}" is already used`);
  }
  return problems;
}
