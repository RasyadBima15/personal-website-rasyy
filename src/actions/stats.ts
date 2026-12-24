'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/db';
import { siteContent } from '@/db/schema';
import { authenticatedAction } from '@/lib/auth';
import { statsSchema, type Stats } from '@/lib/stats';

export async function saveStatsAction(data: Stats) {
  return authenticatedAction(statsSchema, data, async (value) => {
    await db
      .insert(siteContent)
      .values({ key: 'stats', value })
      .onConflictDoUpdate({ target: siteContent.key, set: { value, updatedAt: new Date() } });

    revalidatePath('/');
    return { success: true };
  });
}
