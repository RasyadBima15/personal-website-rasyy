import { getContact } from '@/lib/content';
import { getSiteLinks, isAiMatcherEnabled } from '@/lib/features';
import { SettingsClient } from './settings-client';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const aiMatcherEnabled = await isAiMatcherEnabled();
  const links = await getSiteLinks();
  const contact = await getContact();

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-border pb-4">
        <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">Configuration</span>
        <h1 className="text-3xl font-display font-extrabold text-brand-dark uppercase">Settings</h1>
        <p className="text-xs text-brand-muted mt-1">Manage public website features, links, contact details, and search previews.</p>
      </div>

      <SettingsClient initialAiMatcherEnabled={aiMatcherEnabled} initialLinks={links} initialContact={contact} />
    </div>
  );
}
