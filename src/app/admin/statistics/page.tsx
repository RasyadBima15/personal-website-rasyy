import { getStats } from '@/lib/content';
import { StatisticsClient } from './statistics-client';

export const dynamic = 'force-dynamic';

export default async function AdminStatisticsPage() {
  const content = await getStats();

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-border pb-4">
        <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">Content</span>
        <h1 className="text-3xl font-display font-extrabold text-brand-dark uppercase">Statistics</h1>
        <p className="text-xs text-brand-muted mt-1">The number cards below the hero on the home page.</p>
      </div>

      <StatisticsClient initialContent={content} />
    </div>
  );
}
