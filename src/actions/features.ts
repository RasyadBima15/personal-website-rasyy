'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { authenticatedAction } from '@/lib/auth';
import { contactSchema } from '@/lib/contact';
import { linksSchema, saveSetting } from '@/lib/site-store';

const featureSettingsSchema = linksSchema.extend({ contact: contactSchema });

export async function saveFeatureSettingsAction(data: z.infer<typeof featureSettingsSchema>) {
  return authenticatedAction(featureSettingsSchema, data, async ({ contact, ...links }) => {
    await saveSetting('links', links);
    await saveSetting('contact', contact);

    // The navigation lives in the root layout, so refresh every page under it
    revalidatePath('/', 'layout');
    return { success: true };
  });
}
