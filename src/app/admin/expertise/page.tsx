import { getExpertise } from '@/lib/content';
import { ExpertiseClient } from './expertise-client';

export const dynamic = 'force-dynamic';

export default async function AdminExpertisePage() {
  const content = await getExpertise();

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-border pb-4">
        <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">Content</span>
        <h1 className="text-3xl font-display font-extrabold text-brand-dark uppercase">Expertise</h1>
        <p className="text-xs text-brand-muted mt-1">The &quot;Areas of Expertise&quot; section on the home page.</p>
      </div>

      <ExpertiseClient initialContent={content} />
    </div>
  );
}
