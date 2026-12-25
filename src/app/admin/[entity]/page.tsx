import { db } from '@/db';
import * as schema from '@/db/schema';
import { notFound } from 'next/navigation';
import { ENTITY_CONFIGS } from '@/config/entities';
import { DATE_SORTED_ENTITIES, sortNewestFirst } from '@/lib/newest-first';
import { readStory } from '@/lib/project-story';
import { selectProjects } from '@/lib/projects';
import { EntityTableClient } from './entity-table-client';

export const dynamic = 'force-dynamic';

export default async function AdminEntityPage(props: { params: Promise<{ entity: string }> }) {
  const params = await props.params;
  const config = ENTITY_CONFIGS[params.entity];
  if (!config) {
    notFound();
  }

  // Fetch all skills for relational pickers
  const allSkills = await db.select().from(schema.nicheSkills);

  let items: any[] = [];

  if (params.entity === 'projects') {
    const rawProjs = await selectProjects();
    const junctions = await db.select().from(schema.projectSkills);
    const expJunctions = await db.select().from(schema.projectExperiences);
    items = rawProjs.map((p) => ({
      ...p,
      story: readStory(p.story),
      skillIds: junctions.filter((j) => j.projectId === p.id).map((j) => j.skillId),
      experienceId: expJunctions.find((j) => j.projectId === p.id)?.experienceId || null,
    }));
  } else if (params.entity === 'experiences') {
    const rawExp = await db.select().from(schema.workExperiences);
    const junctions = await db.select().from(schema.experienceSkills);
    items = rawExp.map((e) => ({
      ...e,
      skillIds: junctions.filter((j) => j.experienceId === e.id).map((j) => j.skillId),
    }));
  } else if (params.entity === 'skills') {
    items = allSkills;
  } else if (params.entity === 'certifications') {
    const rawCerts = await db.select().from(schema.certifications);
    const junctions = await db.select().from(schema.certificationSkills);
    items = rawCerts.map((c) => ({
      ...c,
      skillIds: junctions.filter((j) => j.certificationId === c.id).map((j) => j.skillId),
    }));
  } else if (params.entity === 'education') {
    items = await db.select().from(schema.education);
  } else if (params.entity === 'awards') {
    items = await db.select().from(schema.honorsAwards);
  } else if (params.entity === 'languages') {
    items = await db.select().from(schema.languages);
  } else if (params.entity === 'organizations') {
    items = await db.select().from(schema.organizations);
  }

  // Same order as the public page
  const isDateSorted = DATE_SORTED_ENTITIES.includes(params.entity);
  items = isDateSorted ? sortNewestFirst(items) : [...items].sort((a, b) => a.displayOrder - b.displayOrder);

  const experiences =
    params.entity === 'projects'
      ? await db
          .select({ id: schema.workExperiences.id, role: schema.workExperiences.role, company: schema.workExperiences.company })
          .from(schema.workExperiences)
      : [];

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="border-b border-border pb-4 flex items-center justify-between">
        <div>
          <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">Entity View</span>
          <h1 className="text-3xl font-display font-extrabold text-brand-dark uppercase">{config.plural}</h1>
          <p className="text-xs text-brand-muted mt-1">
            {config.description}
            {isDateSorted && ' Sorted by date, newest first.'}
          </p>
        </div>
      </div>

      <EntityTableClient
        entitySlug={params.entity}
        config={config}
        initialItems={items}
        isDateSorted={isDateSorted}
        experiences={experiences}
        allSkills={allSkills.map((s) => ({ id: s.id, label: s.name, sublabel: s.category }))}
      />
    </div>
  );
}
