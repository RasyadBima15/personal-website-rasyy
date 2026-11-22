import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq } from 'drizzle-orm';
import { ProfileEditorClient } from './profile-editor-client';

export const dynamic = 'force-dynamic';

export default async function AdminProfilePage() {
  let settings: typeof schema.siteSettings.$inferSelect | undefined;

  try {
    const [row] = await db
      .select()
      .from(schema.siteSettings)
      .where(eq(schema.siteSettings.id, 'default'))
      .limit(1);
    settings = row;
  } catch (err) {
    console.warn('Could not load siteSettings, falling back to default:', err);
  }

  const initialData = {
    profileImageUrl: settings?.profileImageUrl || null,
    fullName: settings?.fullName || 'Rasyad Bimasatya',
    headline: settings?.headline || 'Backend & AI Engineer',
    subheadline:
      settings?.subheadline ||
      'Specialized in LLM Systems, FastAPI Microservices, RAG Pipelines & High-Performance Cloud Architecture.',
    availabilityStatus: settings?.availabilityStatus || 'Available for new opportunities',
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="pb-4 border-b border-border">
        <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">
          Identity Management
        </span>
        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-brand-dark uppercase">
          Site Profile & Hero Photo
        </h1>
        <p className="text-xs sm:text-sm text-brand-muted mt-1">
          Upload and manage your personal portrait photo and headline information displayed on the public hero section.
        </p>
      </div>

      <ProfileEditorClient initialData={initialData} />
    </div>
  );
}
