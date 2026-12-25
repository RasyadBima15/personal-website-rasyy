'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { authenticatedAction } from '@/lib/auth';
import { deleteR2Asset } from '@/lib/r2';
import { profileSchema, saveSetting } from '@/lib/site-store';

export async function saveSiteSettingsAction(data: z.infer<typeof profileSchema>) {
  return authenticatedAction(profileSchema, data, async (validated) => {
    const [existing] = await db
      .select({ profileImageUrl: schema.siteSettings.profileImageUrl })
      .from(schema.siteSettings)
      .where(eq(schema.siteSettings.id, 'default'))
      .limit(1);

    await saveSetting('profile', validated);

    // If the image was replaced, remove the old image from Cloudflare R2
    if (existing?.profileImageUrl && validated.profileImageUrl && existing.profileImageUrl !== validated.profileImageUrl) {
      await deleteR2Asset(existing.profileImageUrl);
    }

    revalidateTag('portfolio');
    // The name is also in the navbar and footer
    revalidatePath('/', 'layout');
    revalidatePath('/admin/profile');
    return { success: true };
  });
}
