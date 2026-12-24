'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/db';
import { siteContent } from '@/db/schema';
import { authenticatedAction } from '@/lib/auth';
import { expertiseSchema, type Expertise } from '@/lib/expertise';

export async function saveExpertiseAction(data: Expertise) {
  return authenticatedAction(expertiseSchema, data, async (value) => {
    await db
      .insert(siteContent)
      .values({ key: 'expertise', value })
      .onConflictDoUpdate({ target: siteContent.key, set: { value, updatedAt: new Date() } });

    // The menu in the root layout depends on whether there are cards
    revalidatePath('/', 'layout');
    return { success: true };
  });
}
