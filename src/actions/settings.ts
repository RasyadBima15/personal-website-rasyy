'use server';

import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq } from 'drizzle-orm';
import { authenticatedAction } from '@/lib/auth';
import { z } from 'zod';
import { revalidatePath, revalidateTag } from 'next/cache';
import { deleteR2Asset } from '@/lib/r2';

const siteSettingsSchema = z.object({
  profileImageUrl: z.string().nullable().optional(),
  fullName: z.string().min(1),
  headline: z.string().min(1),
  subheadline: z.string().nullable().optional(),
  availabilityStatus: z.string().min(1),
});

export async function saveSiteSettingsAction(data: z.infer<typeof siteSettingsSchema>) {
  return authenticatedAction(siteSettingsSchema, data, async (validated) => {
    // If the image was replaced, remove the old image from Cloudflare R2
    const [existing] = await db
      .select({ profileImageUrl: schema.siteSettings.profileImageUrl })
      .from(schema.siteSettings)
      .where(eq(schema.siteSettings.id, 'default'))
      .limit(1);

    if (
      existing?.profileImageUrl &&
      validated.profileImageUrl &&
      existing.profileImageUrl !== validated.profileImageUrl
    ) {
      await deleteR2Asset(existing.profileImageUrl);
    }

    await db
      .insert(schema.siteSettings)
      .values({
        id: 'default',
        profileImageUrl: validated.profileImageUrl || null,
        fullName: validated.fullName,
        headline: validated.headline,
        subheadline: validated.subheadline || null,
        availabilityStatus: validated.availabilityStatus,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: schema.siteSettings.id,
        set: {
          profileImageUrl: validated.profileImageUrl || null,
          fullName: validated.fullName,
          headline: validated.headline,
          subheadline: validated.subheadline || null,
          availabilityStatus: validated.availabilityStatus,
          updatedAt: new Date(),
        },
      });

    revalidateTag('portfolio');
    // The name is also in the navbar and footer
    revalidatePath('/', 'layout');
    revalidatePath('/admin/profile');
    return { success: true };
  });
}
