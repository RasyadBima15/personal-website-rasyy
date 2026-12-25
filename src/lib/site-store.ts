import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { siteContent, siteSettings } from '../db/schema';
import { contactSchema, DEFAULT_CONTACT } from './contact';
import { DEFAULT_EXPERTISE, expertiseSchema } from './expertise';
import { DEFAULT_STATS, statsSchema } from './stats';

// Settings that exist once for the whole site, shared by the admin panel and the MCP server

export const profileSchema = z.object({
  profileImageUrl: z.string().nullable().optional(),
  fullName: z.string().min(1),
  headline: z.string().min(1),
  subheadline: z.string().nullable().optional(),
  availabilityStatus: z.string().min(1),
});

const linkSchema = z.union([z.literal(''), z.string().trim().url().startsWith('https://').max(500)]);

export const linksSchema = z.object({
  aiMatcherEnabled: z.boolean(),
  // https only, so a javascript: link can never reach the public page. Empty hides the link.
  resumeUrl: linkSchema,
  githubUrl: linkSchema,
  linkedinUrl: linkSchema,
});

export const SETTING_SCHEMAS = {
  profile: profileSchema,
  links: linksSchema,
  contact: contactSchema,
  expertise: expertiseSchema,
  statistics: statsSchema,
};

export type SettingType = keyof typeof SETTING_SCHEMAS;
export const SETTING_TYPES = Object.keys(SETTING_SCHEMAS) as [SettingType, ...SettingType[]];

const CONTENT = {
  contact: { key: 'contact', fallback: DEFAULT_CONTACT },
  expertise: { key: 'expertise', fallback: DEFAULT_EXPERTISE },
  statistics: { key: 'stats', fallback: DEFAULT_STATS },
};

/** The current value, or the built-in one when nothing was saved yet. Database errors are thrown. */
export async function readSetting(type: SettingType): Promise<{ value: any; updatedAt: Date | null }> {
  if (type === 'profile' || type === 'links') {
    const [row] = await db.select().from(siteSettings).where(eq(siteSettings.id, 'default')).limit(1);
    const value =
      type === 'profile'
        ? {
            fullName: row?.fullName ?? 'Rasyad Bimasatya',
            headline: row?.headline ?? 'Backend & AI Engineer',
            subheadline: row?.subheadline ?? null,
            availabilityStatus: row?.availabilityStatus ?? 'Available for new opportunities',
          }
        : {
            aiMatcherEnabled: row?.aiMatcherEnabled ?? false,
            resumeUrl: row?.resumeUrl ?? '',
            githubUrl: row?.githubUrl ?? '',
            linkedinUrl: row?.linkedinUrl ?? '',
          };
    return { value, updatedAt: row?.updatedAt ?? null };
  }
  const { key, fallback } = CONTENT[type];
  const [row] = await db.select().from(siteContent).where(eq(siteContent.key, key)).limit(1);
  return { value: row?.value ?? fallback, updatedAt: row?.updatedAt ?? null };
}

/** Saves a validated setting. */
export async function saveSetting(type: SettingType, value: any) {
  if (type === 'profile' || type === 'links') {
    const values =
      type === 'profile'
        ? {
            // Left undefined, the photo stays as it is
            profileImageUrl: value.profileImageUrl === undefined ? undefined : value.profileImageUrl || null,
            fullName: value.fullName,
            headline: value.headline,
            subheadline: value.subheadline || null,
            availabilityStatus: value.availabilityStatus,
          }
        : {
            aiMatcherEnabled: value.aiMatcherEnabled,
            resumeUrl: value.resumeUrl || null,
            githubUrl: value.githubUrl || null,
            linkedinUrl: value.linkedinUrl || null,
          };
    await db
      .insert(siteSettings)
      .values({ id: 'default', ...values })
      .onConflictDoUpdate({ target: siteSettings.id, set: { ...values, updatedAt: new Date() } });
    return;
  }
  await db
    .insert(siteContent)
    .values({ key: CONTENT[type].key, value })
    .onConflictDoUpdate({ target: siteContent.key, set: { value, updatedAt: new Date() } });
}
