'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/db';
import { siteContent, siteSettings } from '@/db/schema';
import { authenticatedAction } from '@/lib/auth';
import { contactSchema } from '@/lib/contact';

const linkSchema = z.union([z.literal(''), z.string().trim().url().startsWith('https://').max(500)]);

const featureSettingsSchema = z.object({
  aiMatcherEnabled: z.boolean(),
  // https only, so a javascript: link can never reach the public page. Empty hides the link.
  resumeUrl: linkSchema,
  githubUrl: linkSchema,
  linkedinUrl: linkSchema,
  contact: contactSchema,
});

export async function saveFeatureSettingsAction(data: z.infer<typeof featureSettingsSchema>) {
  return authenticatedAction(featureSettingsSchema, data, async (val) => {
    const values = {
      aiMatcherEnabled: val.aiMatcherEnabled,
      resumeUrl: val.resumeUrl || null,
      githubUrl: val.githubUrl || null,
      linkedinUrl: val.linkedinUrl || null,
    };
    await db
      .insert(siteSettings)
      .values({ id: 'default', ...values })
      .onConflictDoUpdate({
        target: siteSettings.id,
        set: { ...values, updatedAt: new Date() },
      });

    await db
      .insert(siteContent)
      .values({ key: 'contact', value: val.contact })
      .onConflictDoUpdate({ target: siteContent.key, set: { value: val.contact, updatedAt: new Date() } });

    // The navigation lives in the root layout, so refresh every page under it
    revalidatePath('/', 'layout');
    return { success: true };
  });
}
