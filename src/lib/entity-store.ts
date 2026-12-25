import { eq } from 'drizzle-orm';
import { db } from '../db';
import * as schema from '../db/schema';
import { generateDeterministicEmbedding } from './embeddings';
import { projectImageUrls } from './project-story';
import { deleteR2Asset } from './r2';

// Reads and writes for every content type, shared by the admin panel and the MCP server.
// Callers check permission and validate with ENTITY_SCHEMAS first.

export const ENTITY_TABLES = {
  projects: schema.projects,
  experiences: schema.workExperiences,
  skills: schema.nicheSkills,
  certifications: schema.certifications,
  education: schema.education,
  awards: schema.honorsAwards,
  languages: schema.languages,
  organizations: schema.organizations,
};

export type EntityType = keyof typeof ENTITY_TABLES;
export const ENTITY_TYPES = Object.keys(ENTITY_TABLES) as [EntityType, ...EntityType[]];

// Every table has the same id, display_order, is_published and updated_at columns, so one type stands in for all
export const entityTable = (type: EntityType) => ENTITY_TABLES[type] as typeof schema.projects;

export async function readSkillIds(type: EntityType, id: string): Promise<string[]> {
  if (type === 'projects') {
    const rows = await db.select().from(schema.projectSkills).where(eq(schema.projectSkills.projectId, id));
    return rows.map((row) => row.skillId);
  }
  if (type === 'experiences') {
    const rows = await db.select().from(schema.experienceSkills).where(eq(schema.experienceSkills.experienceId, id));
    return rows.map((row) => row.skillId);
  }
  if (type === 'certifications') {
    const rows = await db.select().from(schema.certificationSkills).where(eq(schema.certificationSkills.certificationId, id));
    return rows.map((row) => row.skillId);
  }
  return [];
}

async function writeSkillIds(type: EntityType, id: string, skillIds: string[]) {
  if (type === 'projects') {
    await db.delete(schema.projectSkills).where(eq(schema.projectSkills.projectId, id));
    if (skillIds.length) await db.insert(schema.projectSkills).values(skillIds.map((skillId) => ({ projectId: id, skillId }))).onConflictDoNothing();
  } else if (type === 'experiences') {
    await db.delete(schema.experienceSkills).where(eq(schema.experienceSkills.experienceId, id));
    if (skillIds.length) await db.insert(schema.experienceSkills).values(skillIds.map((skillId) => ({ experienceId: id, skillId }))).onConflictDoNothing();
  } else if (type === 'certifications') {
    await db.delete(schema.certificationSkills).where(eq(schema.certificationSkills.certificationId, id));
    if (skillIds.length) await db.insert(schema.certificationSkills).values(skillIds.map((skillId) => ({ certificationId: id, skillId }))).onConflictDoNothing();
  }
}

export async function readProjectExperienceId(projectId: string): Promise<string | null> {
  const [row] = await db.select().from(schema.projectExperiences).where(eq(schema.projectExperiences.projectId, projectId)).limit(1);
  return row?.experienceId ?? null;
}

const imageUrlsOf = (row: any): string[] => [
  ...projectImageUrls(row),
  ...(row.certificateImageUrl ? [row.certificateImageUrl] : []),
  ...(row.imageUrls ?? []),
];

/** Saves a validated entry, creating it when it has no id. Fields left undefined keep their value. */
export async function saveEntity(type: EntityType, validated: any): Promise<string> {
  const table = entityTable(type);
  const { id, skillIds, experienceId, ...fields } = validated;
  const values = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined)) as any;

  // Only words are matched, so the vector is rebuilt from the text on every save
  if (type === 'projects') values.embedding = generateDeterministicEmbedding(`${values.title} ${values.tagline} ${values.deepDiveMarkdown}`);
  if (type === 'skills') values.embedding = generateDeterministicEmbedding(`${values.name} ${values.category}`);

  let savedId: string;
  if (id) {
    const [existing] = await db.select().from(table).where(eq(table.id, id)).limit(1);
    if (!existing) throw new Error('This entry no longer exists.');
    await db.update(table).set({ ...values, updatedAt: new Date() }).where(eq(table.id, id));
    savedId = id;

    // Images are deleted after the update, so a failed save never loses one
    const kept = imageUrlsOf({ ...existing, ...values });
    for (const url of imageUrlsOf(existing)) {
      if (!kept.includes(url)) await deleteR2Asset(url);
    }
  } else {
    const [inserted] = await db.insert(table).values(values).returning();
    savedId = inserted.id;
  }

  if (skillIds) await writeSkillIds(type, savedId, skillIds);
  if (type === 'projects' && experienceId !== undefined) {
    await db.delete(schema.projectExperiences).where(eq(schema.projectExperiences.projectId, savedId));
    if (experienceId) await db.insert(schema.projectExperiences).values({ projectId: savedId, experienceId }).onConflictDoNothing();
  }
  return savedId;
}

export async function deleteEntity(type: EntityType, id: string) {
  const table = entityTable(type);
  const [existing] = await db.select().from(table).where(eq(table.id, id)).limit(1);
  await db.delete(table).where(eq(table.id, id));
  for (const url of existing ? imageUrlsOf(existing) : []) await deleteR2Asset(url);
}

/** False when the entry was saved or deleted after `updatedAt`. */
export async function isEntityCurrent(type: EntityType, id: string, updatedAt: string): Promise<boolean> {
  const table = entityTable(type);
  const [row] = await db.select({ updatedAt: table.updatedAt }).from(table).where(eq(table.id, id)).limit(1);
  return row?.updatedAt.getTime() === new Date(updatedAt).getTime();
}
