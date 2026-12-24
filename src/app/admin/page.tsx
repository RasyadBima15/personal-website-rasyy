import { db } from '@/db';
import * as schema from '@/db/schema';
import Link from 'next/link';
import { ENTITY_CONFIGS } from '@/config/entities';
import { CleanupButton } from '@/components/admin/cleanup-button';
import { getDatabaseStatus, getStorageStatus } from '@/lib/system-status';
import { formatBytes } from '@/lib/unused-files';
import { ArrowRight, Database, EyeOff, HardDrive } from 'lucide-react';

export const dynamic = 'force-dynamic';

const TABLES = {
  skills: schema.nicheSkills,
  experiences: schema.workExperiences,
  projects: schema.projects,
  education: schema.education,
  certifications: schema.certifications,
  awards: schema.honorsAwards,
  languages: schema.languages,
  organizations: schema.organizations,
};

// Only the published flag is read. An unreachable table is left out instead of breaking the page.
async function getCounts() {
  const counts: Record<string, { total: number; drafts: number }> = {};
  await Promise.all(
    Object.entries(TABLES).map(async ([key, value]) => {
      const table = value as typeof schema.projects;
      try {
        const rows = await db.select({ isPublished: table.isPublished }).from(table);
        counts[key] = { total: rows.length, drafts: rows.filter((row) => !row.isPublished).length };
      } catch (err) {
        console.warn(`Could not count ${key}:`, err);
      }
    })
  );
  return counts;
}

export default async function AdminDashboardPage() {
  const [counts, database, storage] = await Promise.all([getCounts(), getDatabaseStatus(), getStorageStatus()]);
  const drafts = Object.values(counts).reduce((sum, count) => sum + count.drafts, 0);

  const statusCards = [
    {
      icon: Database,
      label: 'Database',
      value: database ? 'Connected' : 'Not connected',
      isOk: Boolean(database),
      detail: database && `${formatBytes(database.bytes)} of 1 GB used`,
    },
    {
      icon: HardDrive,
      label: 'Image storage (R2)',
      value: storage ? 'Connected' : 'Not connected',
      isOk: Boolean(storage),
      detail: storage && `${storage.count} files, ${formatBytes(storage.bytes)} of 10 GB used`,
      action: storage?.unused && <CleanupButton count={storage.unused.count} size={formatBytes(storage.unused.bytes)} />,
    },
    {
      icon: EyeOff,
      label: 'Drafts',
      value: String(drafts),
      isOk: true,
      detail: drafts ? 'Hidden from the public site' : 'Everything is published',
    },
  ];

  return (
    <div className="max-w-5xl space-y-10">
      {/* Header */}
      <div className="space-y-1 pb-4 border-b border-border">
        <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">
          Control Panel
        </span>
        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-brand-dark uppercase">
          Content Management
        </h1>
        <p className="text-sm text-brand-muted">
          Manage your personal portfolio entities, relational bindings, and binary media assets in real time.
        </p>
      </div>

      {/* System Status */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statusCards.map(({ icon: Icon, label, value, isOk, detail, action }) => (
          <div key={label} className="p-5 rounded-3xl bg-white border border-border shadow-sm flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-warm-apricot flex items-center justify-center text-amber-900 shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-mono text-brand-muted uppercase">{label}</p>
              <p className={`text-sm font-bold ${isOk ? 'text-brand-dark' : 'text-red-600'}`}>{value}</p>
              {detail && <p className="text-[11px] text-brand-muted">{detail}</p>}
              {action}
            </div>
          </div>
        ))}
      </div>

      {/* Domain Entities Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-display font-bold text-brand-dark uppercase">
          Portfolio Domain Entities
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(ENTITY_CONFIGS).map(([key, cfg]) => {
            const count = counts[key];
            return (
              <Link
                key={key}
                href={`/admin/${key}`}
                className="group p-6 rounded-3xl bg-white border border-border hover:border-brand-dark hover:shadow-md transition flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div>
                  <span className="text-3xl font-display font-extrabold text-brand-dark">
                    {count?.total ?? '?'}
                  </span>
                  <p className="text-xs font-bold text-brand-dark mt-1 group-hover:text-warm-orange transition">
                    {cfg.plural}
                  </p>
                  <p className="text-[11px] text-brand-muted line-clamp-1 mt-0.5">
                    {cfg.singular} records{count?.drafts ? `, ${count.drafts} draft` : ''}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between text-xs font-semibold text-brand-muted group-hover:text-brand-dark transition border-t border-border/60">
                  <span>Manage</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
