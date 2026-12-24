import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { toMediaUrl } from '@/lib/media';
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';
import { ArrowLeft, ArrowUpRight, Github, ExternalLink, Calendar, Layers } from 'lucide-react';

export const revalidate = 3600; // 1-hour ISR cache

export async function generateStaticParams() {
  try {
    const projs = await db.select({ slug: schema.projects.slug }).from(schema.projects);
    return projs.map((p) => ({ slug: p.slug }));
  } catch (err) {
    return [];
  }
}

export default async function ProjectDetailPage({ params }: { params: { slug: string } }) {
  const [project] = await db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.slug, params.slug))
    .limit(1);

  if (!project) {
    notFound();
  }

  // Fetch linked skills
  const linkedSkills = await db
    .select({
      id: schema.nicheSkills.id,
      name: schema.nicheSkills.name,
      category: schema.nicheSkills.category,
      level: schema.nicheSkills.proficiencyLevel,
    })
    .from(schema.projectSkills)
    .innerJoin(schema.nicheSkills, eq(schema.projectSkills.skillId, schema.nicheSkills.id))
    .where(eq(schema.projectSkills.projectId, project.id));

  // Fetch linked work experience (if any)
  const [linkedExp] = await db
    .select({
      company: schema.workExperiences.company,
      role: schema.workExperiences.role,
      startDate: schema.workExperiences.startDate,
      endDate: schema.workExperiences.endDate,
    })
    .from(schema.projectExperiences)
    .innerJoin(schema.workExperiences, eq(schema.projectExperiences.experienceId, schema.workExperiences.id))
    .where(eq(schema.projectExperiences.projectId, project.id))
    .limit(1);

  return (
    <article className="max-w-4xl mx-auto px-6 sm:px-8 py-16 space-y-12">
      {/* Back button */}
      <div>
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 text-xs font-semibold text-brand-muted hover:text-brand-dark transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Projects
        </Link>
      </div>

      {/* Header */}
      <div className="space-y-6 pb-8 border-b border-border">
        <div className="flex flex-wrap items-center gap-3">
          {project.isFeatured && (
            <span className="px-3 py-1 rounded-full bg-warm-apricot/80 border border-warm-amber/30 text-amber-900 font-mono text-xs font-bold">
              Featured Case Study
            </span>
          )}
          {linkedExp && (
            <span className="px-3 py-1 rounded-full bg-white border border-border text-brand-dark font-mono text-xs flex items-center gap-1.5 shadow-sm">
              <Layers className="w-3.5 h-3.5 text-warm-orange" /> Produced @ {linkedExp.company}
            </span>
          )}
          {project.completionDate && (
            <span className="text-xs font-mono text-brand-muted flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Completed: {project.completionDate}
            </span>
          )}
        </div>

        <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-brand-dark tracking-tight leading-tight">
          {project.title}
        </h1>
        <p className="text-base sm:text-lg text-brand-muted leading-relaxed max-w-2xl">
          {project.tagline}
        </p>

        {/* Action Links */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:border-brand-dark border border-border text-xs font-semibold text-brand-dark transition shadow-sm"
            >
              <Github className="w-4 h-4" /> Source Code Repository <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-dark hover:bg-neutral-800 text-white text-xs font-semibold transition shadow-sm"
            >
              <ExternalLink className="w-4 h-4" /> Live Interactive Deployment <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Associated Skills */}
      {linkedSkills.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-mono font-semibold text-brand-muted uppercase tracking-wider">
            Technical Architecture Stack
          </h3>
          <div className="flex flex-wrap gap-2">
            {linkedSkills.map((s) => (
              <span
                key={s.id}
                className="px-3.5 py-1.5 rounded-full bg-white border border-border text-xs font-mono text-brand-dark shadow-sm"
              >
                {s.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Architecture Visual Diagram / Hero Image */}
      {project.architectureImageUrl && (
        <div className="space-y-3">
          <h3 className="text-xs font-mono font-semibold text-brand-muted uppercase tracking-wider">
            Architecture Blueprint & Workflow
          </h3>
          <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-border shadow-sm bg-white">
            <Image
              src={toMediaUrl(project.architectureImageUrl)}
              alt={`${project.title} Architectural Blueprint`}
              fill
              className="object-cover"
            />
          </div>
        </div>
      )}

      {/* Markdown Deep Dive Article */}
      <div className="bg-white rounded-3xl border border-border p-8 sm:p-12 shadow-sm">
        <div className="prose prose-stone max-w-none prose-headings:font-display prose-headings:font-bold prose-headings:text-brand-dark prose-p:text-brand-muted prose-p:leading-relaxed prose-strong:text-brand-dark prose-code:font-mono prose-code:text-warm-orange prose-pre:bg-[#FAF9F6] prose-pre:border prose-pre:border-border">
          <ReactMarkdown rehypePlugins={[rehypeSanitize]}>
            {project.deepDiveMarkdown}
          </ReactMarkdown>
        </div>
      </div>
    </article>
  );
}
