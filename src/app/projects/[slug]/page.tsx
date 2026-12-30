import { db } from '@/db';
import * as schema from '@/db/schema';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ScreenshotRow } from '@/components/public/screenshot-row';
import { StoryCollage } from '@/components/public/story-collage';
import { StoryImages } from '@/components/public/story-images';
import { readStory, toPoints } from '@/lib/project-story';
import { selectProjects } from '@/lib/projects';
import { MarkdownContent } from '@/components/markdown-content';
import { ArrowDown, ArrowLeft, ArrowUpRight, Github, ExternalLink, Lock } from 'lucide-react';

export const revalidate = 3600; // 1-hour ISR cache

export async function generateStaticParams() {
  try {
    const projs = await db.select({ slug: schema.projects.slug }).from(schema.projects).where(eq(schema.projects.isPublished, true));
    return projs.map((p) => ({ slug: p.slug }));
  } catch (err) {
    return [];
  }
}

export default async function ProjectDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const [project] = await selectProjects(eq(schema.projects.slug, params.slug));

  if (!project?.isPublished) {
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

  const story = readStory(project.story);
  const cover = project.architectureImageUrl ? [{ url: project.architectureImageUrl, caption: '' }] : [];
  const eyebrow = [
    project.isFeatured ? 'Featured case study' : 'Case study',
    story.year || project.completionDate?.slice(0, 4),
    linkedExp?.company,
  ].filter(Boolean);
  const facts = [
    { label: 'My role', value: story.role },
    { label: 'Team', value: story.team },
  ].filter((fact) => fact.value);

  // The cover is only used when there is no main screen, so the same product is not shown twice
  const images = [...(story.mainScreen.length > 0 ? story.mainScreen : cover), ...story.features];
  // Research projects explain why the study was done and what it found, instead of an impact
  const isResearch = Boolean(story.researchTitle);
  const impact = isResearch ? [] : story.impact;
  const hasStory = Boolean(story.problem || story.solution || impact.length > 0 || (isResearch && story.researchFinding));
  const screenshots = story.isMobileApp ? [...images, ...story.result] : [];
  const problemText = story.problem && (
    <StorySection title={isResearch ? 'Why This Research' : 'The Problem'}>
      <StoryText>{story.problem}</StoryText>
    </StorySection>
  );
  const impactText = impact.length > 0 && (
    <StorySection title="Impact">
      <StoryPoints points={impact} />
    </StorySection>
  );
  const builtText = (
    <>
      {story.solution && (
        <StorySection title="What I Built">
          <StoryPoints points={toPoints(story.solution)} />
        </StorySection>
      )}
      {/* Scope, Method, and Findings are only for projects that are also research */}
      {isResearch && story.researchScope && (
        <StorySection title="Scope">
          <StoryPoints points={toPoints(story.researchScope)} />
        </StorySection>
      )}
      {isResearch && story.researchMethod && (
        <StorySection title="Method">
          <StoryPoints points={toPoints(story.researchMethod)} />
        </StorySection>
      )}
      {isResearch && story.researchFinding && (
        <StorySection title="Findings">
          <StoryPoints points={toPoints(story.researchFinding)} />
        </StorySection>
      )}
    </>
  );
  const storyText = (
    <>
      {problemText}
      {builtText}
      {impactText}
    </>
  );

  return (
    <article className="max-w-6xl mx-auto px-6 sm:px-8 py-12 sm:py-16 space-y-14">
      <Link
        href="/#projects"
        className="inline-flex items-center gap-2 text-xs font-semibold text-brand-muted hover:text-brand-dark transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back to All Projects
      </Link>

      {/* Summary */}
      <header className="space-y-6">
        <p className="text-xs font-mono font-semibold text-warm-orange">{eyebrow.join(' · ')}</p>
        <h1 className="max-w-4xl text-3xl sm:text-5xl font-display font-extrabold text-brand-dark tracking-tight leading-tight">
          {project.title}
        </h1>
        <p className="text-base sm:text-lg text-brand-muted leading-relaxed max-w-2xl">{project.tagline}</p>

        {facts.length > 0 && (
          <dl className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-10 gap-y-4 py-5 border-y border-border">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-xs font-mono text-brand-muted">{label}</dt>
                <dd className="text-sm font-semibold text-brand-dark mt-0.5">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-dark hover:bg-neutral-800 text-white text-xs font-semibold transition shadow-sm"
            >
              <ExternalLink className="w-4 h-4" /> Live Demo <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          )}
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:border-brand-dark border border-border text-xs font-semibold text-brand-dark transition shadow-sm"
            >
              <Github className="w-4 h-4" /> Source Code <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border text-xs text-brand-muted">
              <Lock className="w-4 h-4 shrink-0" /> Private code{story.privateReason && `: ${story.privateReason}`}
            </span>
          )}
          <a
            href="#technical"
            className="inline-flex items-center gap-2 px-3 py-2.5 text-xs font-semibold text-brand-dark hover:text-warm-orange transition"
          >
            Jump to technical details <ArrowDown className="w-3.5 h-3.5" />
          </a>
          {screenshots.length > 0 && (
            <a
              href="#screenshots"
              className="inline-flex items-center gap-2 px-3 py-2.5 text-xs font-semibold text-brand-dark hover:text-warm-orange transition"
            >
              See screenshots <ArrowDown className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </header>

      {/* The story, for every reader */}
      {story.isMobileApp ? (
        <>
          {/* The problem and the impact share the left column. Small screens keep the reading order. */}
          {hasStory && (
            <div className="space-y-10 lg:space-y-0 lg:grid lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-10 lg:items-start">
              <div className="lg:col-start-1 empty:hidden">{problemText}</div>
              <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2 space-y-10 empty:hidden">{builtText}</div>
              <div className="lg:col-start-1 empty:hidden">{impactText}</div>
            </div>
          )}
          {screenshots.length > 0 && <ScreenshotRow images={screenshots} alt={project.title} />}
        </>
      ) : hasStory && images.length > 0 ? (
        <StoryCollage images={images} results={story.result} alt={project.title}>
          {storyText}
        </StoryCollage>
      ) : (
        <>
          {hasStory && <div className="max-w-2xl space-y-10">{storyText}</div>}
          <StoryImages images={[...images, ...story.result]} alt={project.title} />
        </>
      )}

      {/* For technical readers */}
      <section id="technical" className="bg-white rounded-3xl border border-border p-6 sm:p-10 shadow-sm space-y-8">
        <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-brand-dark">How It Works</h2>
        {linkedSkills.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {linkedSkills.map((s) => (
              <li key={s.id} className="px-3.5 py-1.5 rounded-full bg-[#FAF9F6] border border-border text-xs font-mono text-brand-dark">
                {s.name}
              </li>
            ))}
          </ul>
        )}
        <StoryImages images={story.architecture} alt={`${project.title} architecture`} />
        <MarkdownContent>{project.deepDiveMarkdown}</MarkdownContent>
      </section>

      {story.learned.length > 0 && (
        <StorySection title="What I Learned">
          <StoryPoints points={story.learned} />
        </StorySection>
      )}
    </article>
  );
}

function StorySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-brand-dark">{title}</h2>
      {children}
    </section>
  );
}

function StoryText({ children }: { children: string }) {
  return <p className="max-w-2xl text-base text-brand-dark/80 leading-relaxed whitespace-pre-line">{children}</p>;
}

function StoryPoints({ points }: { points: string[] }) {
  if (points.length === 0) return null;
  return (
    <ul className="max-w-2xl space-y-3">
      {points.map((point) => (
        <li key={point} className="flex gap-3 text-base text-brand-dark/80 leading-relaxed">
          <span aria-hidden className="mt-2.5 w-1.5 h-1.5 shrink-0 rounded-full bg-warm-orange" />
          {point}
        </li>
      ))}
    </ul>
  );
}
