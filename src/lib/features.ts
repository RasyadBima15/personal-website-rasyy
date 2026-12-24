import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { siteSettings } from '@/db/schema';

// Falls back to disabled when the database is unreachable or not yet migrated.
export async function isAiMatcherEnabled(): Promise<boolean> {
  try {
    const [row] = await db
      .select({ enabled: siteSettings.aiMatcherEnabled })
      .from(siteSettings)
      .where(eq(siteSettings.id, 'default'))
      .limit(1);
    return row?.enabled ?? false;
  } catch (err) {
    console.warn('Could not read feature settings:', err);
    return false;
  }
}

export async function getSiteLinks() {
  try {
    const [row] = await db
      .select({
        resumeUrl: siteSettings.resumeUrl,
        githubUrl: siteSettings.githubUrl,
        linkedinUrl: siteSettings.linkedinUrl,
      })
      .from(siteSettings)
      .where(eq(siteSettings.id, 'default'))
      .limit(1);
    return {
      resumeUrl: row?.resumeUrl ?? '',
      githubUrl: row?.githubUrl ?? '',
      linkedinUrl: row?.linkedinUrl ?? '',
    };
  } catch (err) {
    console.warn('Could not read site links:', err);
    return { resumeUrl: '', githubUrl: '', linkedinUrl: '' };
  }
}
