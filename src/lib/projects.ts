import { asc, getTableColumns, type SQL } from 'drizzle-orm';
import { db } from '@/db';
import { projects } from '@/db/schema';

// Falls back to the columns without the story, so pages keep working before `db:push` has run
export async function selectProjects(where?: SQL): Promise<(typeof projects.$inferSelect)[]> {
  try {
    return await db.select().from(projects).where(where).orderBy(asc(projects.displayOrder));
  } catch {
    const { story, ...columns } = getTableColumns(projects);
    const rows = await db.select(columns).from(projects).where(where).orderBy(asc(projects.displayOrder));
    return rows.map((row) => ({ ...row, story: {} }));
  }
}
