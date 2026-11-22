'use server';

import { db } from '@/db';
import * as schema from '@/db/schema';
import { authenticatedAction } from '@/lib/auth';
import { z } from 'zod';
import { revalidatePath, revalidateTag } from 'next/cache';

const siteSettingsSchema = z.object({
  profileImageUrl: z.string().nullable().optional(),
  fullName: z.string().min(1),
  headline: z.string().min(1),
  subheadline: z.string().nullable().optional(),
  availabilityStatus: z.string().min(1),
});

export async function saveSiteSettingsAction(data: z.infer<typeof siteSettingsSchema>) {
  return authenticatedAction(siteSettingsSchema, data, async (validated) => {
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
    revalidatePath('/');
    revalidatePath('/admin/profile');
    return { success: true };
  });
}
