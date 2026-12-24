'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { authenticatedAction } from '@/lib/auth';
import { deleteR2Asset } from '@/lib/r2';
import { getUnusedFiles } from '@/lib/system-status';

export async function deleteUnusedFilesAction() {
  return authenticatedAction(z.object({}), {}, async () => {
    // Looked up again here, so a file saved since the dashboard was opened is kept
    const files = await getUnusedFiles();
    let deleted = 0;
    for (const file of files) {
      if (await deleteR2Asset(file.key)) deleted += 1;
    }
    revalidatePath('/admin');
    return { deleted, failed: files.length - deleted };
  });
}
