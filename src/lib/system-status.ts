import { ListObjectsV2Command } from '@aws-sdk/client-s3';
import { sql } from 'drizzle-orm';
import { db } from '@/db';
import * as schema from '@/db/schema';
import { r2Client } from './r2';
import { findUnusedFiles, type StoredFile } from './unused-files';

async function listFiles(): Promise<StoredFile[]> {
  const files: StoredFile[] = [];
  let token: string | undefined;
  do {
    const page = await r2Client.send(
      new ListObjectsV2Command({ Bucket: process.env.R2_BUCKET_NAME || 'portfolio-assets', ContinuationToken: token })
    );
    for (const item of page.Contents ?? []) {
      // Without a date the file counts as new, so it is never offered for cleanup
      if (item.Key) files.push({ key: item.Key, size: item.Size ?? 0, modifiedAt: item.LastModified ?? new Date() });
    }
    token = page.NextContinuationToken;
  } while (token);
  return files;
}

// Every table that can hold an upload, including image links written inside Markdown.
// A failed query throws, so files are never called unused based on partial content.
async function getSavedContent(): Promise<string> {
  const rows = await Promise.all([
    db.select().from(schema.siteSettings),
    db.select().from(schema.siteContent),
    db.select().from(schema.projects),
    db.select().from(schema.workExperiences),
    db.select().from(schema.education),
    db.select().from(schema.certifications),
    db.select().from(schema.honorsAwards),
    db.select().from(schema.organizations),
  ]);
  return JSON.stringify(rows);
}

export async function getUnusedFiles(): Promise<StoredFile[]> {
  const files = await listFiles();
  return findUnusedFiles(files, await getSavedContent());
}

const totalSize = (files: StoredFile[]) => files.reduce((sum, file) => sum + file.size, 0);

/** Null when R2 cannot be reached. `unused` is null when the content could not be compared. */
export async function getStorageStatus() {
  try {
    const files = await listFiles();
    const unused = await getSavedContent()
      .then((content) => findUnusedFiles(files, content))
      .catch(() => null);
    return {
      count: files.length,
      bytes: totalSize(files),
      unused: unused && { count: unused.length, bytes: totalSize(unused) },
    };
  } catch (err) {
    console.warn('Could not read the R2 bucket:', err);
    return null;
  }
}

/** Null when the database cannot be reached. */
export async function getDatabaseStatus() {
  try {
    const [row] = await db
      .select({ bytes: sql<string>`pg_database_size(current_database())` })
      .from(sql`(select 1) as one`);
    return { bytes: Number(row.bytes) };
  } catch (err) {
    console.warn('Could not read the database size:', err);
    return null;
  }
}
