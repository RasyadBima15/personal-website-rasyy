import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { siteContent } from '@/db/schema';
import { DEFAULT_EXPERTISE, expertiseSchema, type Expertise } from './expertise';

// Read on its own so a missing table only affects this section
export async function getExpertise(): Promise<Expertise> {
  try {
    const [row] = await db.select().from(siteContent).where(eq(siteContent.key, 'expertise')).limit(1);
    const parsed = expertiseSchema.safeParse(row?.value);
    return parsed.success ? parsed.data : DEFAULT_EXPERTISE;
  } catch (err) {
    console.warn('Could not read the expertise content:', err);
    return DEFAULT_EXPERTISE;
  }
}
