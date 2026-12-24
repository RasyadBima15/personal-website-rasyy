import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { siteContent } from '@/db/schema';
import { contactSchema, DEFAULT_CONTACT, type Contact } from './contact';
import { DEFAULT_EXPERTISE, expertiseSchema, type Expertise } from './expertise';
import { DEFAULT_STATS, statsSchema, type Stats } from './stats';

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

export async function getStats(): Promise<Stats> {
  try {
    const [row] = await db.select().from(siteContent).where(eq(siteContent.key, 'stats')).limit(1);
    const parsed = statsSchema.safeParse(row?.value);
    return parsed.success ? parsed.data : DEFAULT_STATS;
  } catch (err) {
    console.warn('Could not read the statistics content:', err);
    return DEFAULT_STATS;
  }
}

export async function getContact(): Promise<Contact> {
  try {
    const [row] = await db.select().from(siteContent).where(eq(siteContent.key, 'contact')).limit(1);
    const parsed = contactSchema.safeParse(row?.value);
    return parsed.success ? parsed.data : DEFAULT_CONTACT;
  } catch (err) {
    console.warn('Could not read the contact settings:', err);
    return DEFAULT_CONTACT;
  }
}
