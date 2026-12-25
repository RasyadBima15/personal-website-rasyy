import type { ProjectStory } from '../lib/project-story';
import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  integer,
  timestamp,
  date,
  jsonb,
  primaryKey,
} from 'drizzle-orm/pg-core';

// -----------------------------------------------------------------------------
// 1. Niche Skills
// -----------------------------------------------------------------------------
export const nicheSkills = pgTable('niche_skills', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 100 }).notNull().unique(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  category: varchar('category', { length: 50 }).notNull(), // 'AI & Machine Learning', 'Backend & APIs', 'Data Engineering', 'DevOps & Cloud', 'Languages'
  proficiencyLevel: varchar('proficiency_level', { length: 30 }).notNull(), // 'Expert', 'Proficient', 'Familiar'
  embedding: jsonb('embedding').$type<number[]>(), // 384-dimensional dense vector representation
  displayOrder: integer('display_order').default(0).notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// -----------------------------------------------------------------------------
// 2. Work Experience
// -----------------------------------------------------------------------------
export const workExperiences = pgTable('work_experiences', {
  id: uuid('id').defaultRandom().primaryKey(),
  company: varchar('company', { length: 150 }).notNull(),
  role: varchar('role', { length: 150 }).notNull(),
  employmentType: varchar('employment_type', { length: 50 }).notNull(), // 'Full-time', 'Internship', 'Contract'
  location: varchar('location', { length: 100 }).notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date'),
  isCurrent: boolean('is_current').default(false).notNull(),
  description: text('description').notNull(),
  highlights: jsonb('highlights').$type<string[]>().default([]).notNull(),
  imageUrls: jsonb('image_urls').$type<string[]>().default([]).notNull(),
  displayOrder: integer('display_order').default(0).notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// -----------------------------------------------------------------------------
// 3. Projects
// -----------------------------------------------------------------------------
export const projects = pgTable('projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  tagline: varchar('tagline', { length: 300 }).notNull(),
  deepDiveMarkdown: text('deep_dive_markdown').notNull(),
  architectureImageUrl: varchar('architecture_image_url', { length: 500 }), // The cover. The diagram is in story.architecture
  story: jsonb('story').$type<Partial<ProjectStory>>().default({}).notNull(),
  repoUrl: varchar('repo_url', { length: 500 }),
  demoUrl: varchar('demo_url', { length: 500 }),
  embedding: jsonb('embedding').$type<number[]>(), // 384-dimensional dense vector representation
  isFeatured: boolean('is_featured').default(false).notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  completionDate: date('completion_date'),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// -----------------------------------------------------------------------------
// Relational Junction Tables (M:N)
// -----------------------------------------------------------------------------
export const projectSkills = pgTable('project_skills', {
  projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  skillId: uuid('skill_id').references(() => nicheSkills.id, { onDelete: 'cascade' }).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.projectId, t.skillId] }),
}));

export const experienceSkills = pgTable('experience_skills', {
  experienceId: uuid('experience_id').references(() => workExperiences.id, { onDelete: 'cascade' }).notNull(),
  skillId: uuid('skill_id').references(() => nicheSkills.id, { onDelete: 'cascade' }).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.experienceId, t.skillId] }),
}));

export const projectExperiences = pgTable('project_experiences', {
  projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  experienceId: uuid('experience_id').references(() => workExperiences.id, { onDelete: 'cascade' }).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.projectId, t.experienceId] }),
}));

// -----------------------------------------------------------------------------
// 4. Education
// -----------------------------------------------------------------------------
export const education = pgTable('education', {
  id: uuid('id').defaultRandom().primaryKey(),
  institution: varchar('institution', { length: 200 }).notNull(),
  degree: varchar('degree', { length: 150 }).notNull(),
  fieldOfStudy: varchar('field_of_study', { length: 150 }).notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date'),
  gpa: varchar('gpa', { length: 20 }),
  activities: text('activities'),
  displayOrder: integer('display_order').default(0).notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// -----------------------------------------------------------------------------
// 5. Licenses & Certifications
// -----------------------------------------------------------------------------
export const certifications = pgTable('certifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 200 }).notNull(),
  issuer: varchar('issuer', { length: 150 }).notNull(),
  issueDate: date('issue_date').notNull(),
  expiryDate: date('expiry_date'),
  credentialId: varchar('credential_id', { length: 150 }),
  credentialUrl: varchar('credential_url', { length: 500 }),
  certificateImageUrl: varchar('certificate_image_url', { length: 500 }),
  displayOrder: integer('display_order').default(0).notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const certificationSkills = pgTable('certification_skills', {
  certificationId: uuid('certification_id').references(() => certifications.id, { onDelete: 'cascade' }).notNull(),
  skillId: uuid('skill_id').references(() => nicheSkills.id, { onDelete: 'cascade' }).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.certificationId, t.skillId] }),
}));

// -----------------------------------------------------------------------------
// 6. Honors & Awards
// -----------------------------------------------------------------------------
export const honorsAwards = pgTable('honors_awards', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  issuer: varchar('issuer', { length: 150 }).notNull(),
  dateAwarded: date('date_awarded').notNull(),
  description: text('description'),
  imageUrls: jsonb('image_urls').$type<string[]>().default([]).notNull(),
  displayOrder: integer('display_order').default(0).notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// -----------------------------------------------------------------------------
// 7. Languages
// -----------------------------------------------------------------------------
export const languages = pgTable('languages', {
  id: uuid('id').defaultRandom().primaryKey(),
  language: varchar('language', { length: 100 }).notNull(),
  proficiency: varchar('proficiency', { length: 50 }).notNull(), // 'Native', 'Intermediate', 'Conversational'
  displayOrder: integer('display_order').default(0).notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// -----------------------------------------------------------------------------
// 8. Organizations & Volunteering
// -----------------------------------------------------------------------------
export const organizations = pgTable('organizations', {
  id: uuid('id').defaultRandom().primaryKey(),
  organization: varchar('organization', { length: 200 }).notNull(),
  role: varchar('role', { length: 150 }).notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date'),
  description: text('description'),
  imageUrls: jsonb('image_urls').$type<string[]>().default([]).notNull(),
  displayOrder: integer('display_order').default(0).notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// -----------------------------------------------------------------------------
// 9. Site Profile & Hero Settings
// -----------------------------------------------------------------------------
export const siteSettings = pgTable('site_settings', {
  id: varchar('id', { length: 50 }).primaryKey().default('default'),
  profileImageUrl: varchar('profile_image_url', { length: 500 }),
  fullName: varchar('full_name', { length: 150 }).default('Rasyad Bimasatya'),
  headline: varchar('headline', { length: 200 }).default('Backend & AI Engineer'),
  subheadline: text('subheadline'),
  availabilityStatus: varchar('availability_status', { length: 100 }).default('Available for new opportunities'),
  aiMatcherEnabled: boolean('ai_matcher_enabled').default(false).notNull(),
  resumeUrl: varchar('resume_url', { length: 500 }).default('https://drive.google.com/file/d/1YtSrYW3zJJ58aa9rd55gXL24bRqWEMdM/view?usp=sharing'),
  githubUrl: varchar('github_url', { length: 500 }).default('https://github.com/RasyadBima15'),
  linkedinUrl: varchar('linkedin_url', { length: 500 }).default('https://www.linkedin.com/in/rasyad-bimasatya/'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Editable text blocks of the public site, one row per section
export const siteContent = pgTable('site_content', {
  key: varchar('key', { length: 50 }).primaryKey(),
  value: jsonb('value').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
