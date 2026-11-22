import { db } from '@/db';
import * as schema from '@/db/schema';
import Link from 'next/link';
import { ENTITY_CONFIGS } from '@/config/entities';
import { ArrowRight, Database, Server, HardDrive, CheckCircle2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [
    skillsCount,
    expCount,
    projCount,
    eduCount,
    certCount,
    awardCount,
    langCount,
    orgCount,
  ] = await Promise.all([
    db.select().from(schema.nicheSkills),
    db.select().from(schema.workExperiences),
    db.select().from(schema.projects),
    db.select().from(schema.education),
    db.select().from(schema.certifications),
    db.select().from(schema.honorsAwards),
    db.select().from(schema.languages),
    db.select().from(schema.organizations),
  ]);

  const counts: Record<string, number> = {
    skills: skillsCount.length,
    experiences: expCount.length,
    projects: projCount.length,
    education: eduCount.length,
    certifications: certCount.length,
    awards: awardCount.length,
    languages: langCount.length,
    organizations: orgCount.length,
  };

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

      {/* System Status Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-border shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-warm-apricot flex items-center justify-center text-amber-900 shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-mono text-brand-muted uppercase">Database Engine</p>
            <p className="text-sm font-bold text-brand-dark">Neon Postgres (Live)</p>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-border shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-warm-apricot flex items-center justify-center text-amber-900 shrink-0">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-mono text-brand-muted uppercase">Cache Invalidation</p>
            <p className="text-sm font-bold text-brand-dark">Instant On-Demand ISR</p>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-border shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-warm-apricot flex items-center justify-center text-amber-900 shrink-0">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-mono text-brand-muted uppercase">Storage Pipeline</p>
            <p className="text-sm font-bold text-brand-dark">Cloudflare R2 Direct</p>
          </div>
        </div>
      </div>

      {/* Domain Entities Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-display font-bold text-brand-dark uppercase">
          Portfolio Domain Entities
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(ENTITY_CONFIGS).map(([key, cfg]) => {
            const count = counts[key] ?? 0;
            return (
              <Link
                key={key}
                href={`/admin/${key}`}
                className="group p-6 rounded-3xl bg-white border border-border hover:border-brand-dark hover:shadow-md transition flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div>
                  <span className="text-3xl font-display font-extrabold text-brand-dark">
                    {count}
                  </span>
                  <p className="text-xs font-bold text-brand-dark mt-1 group-hover:text-warm-orange transition">
                    {cfg.plural}
                  </p>
                  <p className="text-[11px] text-brand-muted line-clamp-1 mt-0.5">
                    {cfg.singular} records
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
