'use client';

import { useState } from 'react';
import { ProjectCover } from '@/components/public/project-cover';
import { ImageGallery } from '@/components/public/image-gallery';
import { WorkSearchInput } from '@/components/public/work-search-input';
import type { Expertise } from '@/lib/expertise';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown, Github, ExternalLink, Lock, Calendar, Building2, Award, Sparkles } from 'lucide-react';

interface Skill {
  id: string;
  name: string;
  category: string;
  proficiencyLevel: string;
}

interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  architectureImageUrl: string | null;
  repoUrl: string | null;
  demoUrl: string | null;
  isFeatured: boolean;
  skillIds: string[];
}

interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  employmentType: string;
  startDate: string;
  endDate: string | null;
  description: string;
  highlights: string[];
  imageUrls: string[];
  skillIds: string[];
}

interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialUrl: string | null;
  certificateImageUrl: string | null;
  skillIds: string[];
}

const PROJECT_LIMIT = 4;

const QUICK_SEARCHES = ['LLM', 'RAG', 'FastAPI', 'PostgreSQL'];

export function SkillFilter({
  expertise,
  skills,
  projects,
  experiences,
  certifications,
}: {
  expertise: Expertise;
  skills: Skill[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  certifications: CertificationItem[];
}) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [showAllProjects, setShowAllProjects] = useState(false);
  // Picked tags plus whatever is being typed; an item needs to match only one of them
  const needles = [...selected, query.trim()].filter(Boolean).map((t) => t.toLowerCase());

  // An item matches on its own text or on the name of any skill attached to it
  const matches = (skillIds: string[], ...texts: string[]) =>
    !needles.length ||
    [...texts, ...skills.filter((s) => skillIds.includes(s.id)).map((s) => s.name)].some((text) =>
      needles.some((needle) => text.toLowerCase().includes(needle))
    );

  const filteredProjects = projects.filter((p) => matches(p.skillIds, p.title, p.tagline));
  // A search shows every match, so results are never hidden behind the button
  const isLimited = !needles.length && !showAllProjects;
  const canExpand = !needles.length && projects.length > PROJECT_LIMIT;

  const toggleProjects = () => {
    setShowAllProjects(!showAllProjects);
    // Closing removes the cards above the button, so go back to the start of the list
    if (showAllProjects) document.getElementById('projects')?.scrollIntoView();
  };

  const filteredExperiences = experiences.filter((e) =>
    matches(e.skillIds, e.role, e.company, e.description, ...(e.highlights || []))
  );
  const filteredCertifications = certifications.filter((c) => matches(c.skillIds, c.name, c.issuer));

  const total = filteredProjects.length + filteredExperiences.length + filteredCertifications.length;
  // Only when a search emptied the list, not when there is no data yet
  const noMatch = (items: unknown[], message: string) =>
    needles.length > 0 &&
    items.length === 0 && (
      <div className="rounded-3xl border border-dashed border-border-strong p-8 text-center space-y-3">
        <p className="text-sm text-brand-muted">{message}</p>
        <button
          type="button"
          onClick={() => {
            setQuery('');
            setSelected([]);
          }}
          className="px-4 py-2 rounded-full border border-border bg-white text-xs font-semibold text-brand-dark hover:border-brand-dark transition"
        >
          Clear search
        </button>
      </div>
    );

  const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

  return (
    <div className="space-y-12">
      
      {/* 1. Core Competencies / Services Section, edited in Admin > Expertise */}
      {expertise.cards.length > 0 && (
        <section id="competencies" className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-border">
            <div data-reveal>
              <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">
                Areas of Expertise
              </span>
              <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-brand-dark mt-1 uppercase">
                {expertise.title}
              </h2>
            </div>
            <p className="text-sm text-brand-muted max-w-md">{expertise.intro}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {expertise.cards.map((card, index) => (
              <div
                key={index}
                data-reveal
                className="bg-white p-7 rounded-3xl border border-border shadow-sm space-y-3 relative group hover:border-brand-dark transition"
              >
                <span className="text-3xl font-display font-bold text-border-strong group-hover:text-warm-orange transition">
                  / {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="text-base font-bold text-brand-dark">{card.title}</h3>
                <p className="text-xs text-brand-muted leading-relaxed">{card.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 2. Search across projects, experience and certifications */}
      <div data-reveal className="relative z-20 bg-white rounded-3xl border border-border p-6 shadow-sm space-y-4">
        <label htmlFor="work-search" className="block text-xs font-mono font-semibold uppercase tracking-wider text-brand-muted">
          Search my work
        </label>

        <WorkSearchInput skills={skills} value={query} onChange={setQuery} selected={selected} onSelectedChange={setSelected} />

        <div className="flex flex-wrap items-center gap-2">
          {QUICK_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              aria-pressed={selected.includes(term)}
              onClick={() => setSelected(selected.includes(term) ? selected.filter((t) => t !== term) : [...selected, term])}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                selected.includes(term)
                  ? 'bg-brand-dark text-white border-brand-dark'
                  : 'bg-[#FAF9F6] text-brand-dark border-border hover:border-brand-dark'
              }`}
            >
              {term}
            </button>
          ))}
        </div>

        <p role="status" className="text-xs text-brand-muted empty:hidden">
          {needles.length > 0 &&
            (total === 0
              ? 'Nothing found. Try another word.'
              : `${count(filteredProjects.length, 'project')}, ${count(filteredExperiences.length, 'experience')}, ${count(filteredCertifications.length, 'certification')}`)}
        </p>
      </div>

      {/* 3. Recent Featured Projects */}
      <section id="projects" className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border">
          <div data-reveal>
            <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">
              Portfolio
            </span>
            <h2 className="text-4xl sm:text-5xl font-display font-extrabold tracking-tight text-brand-dark mt-1 uppercase">
              Recent Projects
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-brand-muted max-w-sm sm:text-right">
            Real-world systems evaluated through empirical benchmarks and deployed codebases.
          </p>
        </div>

        {noMatch(filteredProjects, 'No projects match the selected skills.')}

        <div id="project-list" className="grid grid-cols-1 md:grid-cols-2 gap-8 empty:hidden">
          {filteredProjects.map((project, idx) => (
            <div
              key={project.id}
              data-reveal
              // Hidden with CSS instead of left out, so search engines still find every project
              className={`bg-white rounded-4xl border border-border overflow-hidden shadow-sm hover:shadow-md hover:border-brand-dark transition duration-300 flex-col group ${
                isLimited && idx >= PROJECT_LIMIT ? 'hidden' : 'flex'
              }`}
            >
              {/* Project Image */}
              <div className="relative aspect-[16/10] w-full bg-surface-elevated overflow-hidden">
                {project.architectureImageUrl ? (
                  <ProjectCover url={project.architectureImageUrl} alt={project.title} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-mono text-xs text-brand-muted">
                    No image yet
                  </div>
                )}
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-border text-[11px] font-mono font-bold text-brand-dark shadow-sm">
                    PROJ / 0{idx + 1}
                  </span>
                </div>
              </div>

              {/* Project Details */}
              <div className="p-7 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="text-xl font-display font-bold text-brand-dark group-hover:text-warm-orange transition leading-snug">
                    {project.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-brand-muted leading-relaxed line-clamp-3">
                    {project.tagline}
                  </p>
                </div>

                <div className="pt-4 border-t border-border flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {project.repoUrl ? (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-brand-muted hover:text-brand-dark flex items-center gap-1 transition"
                      >
                        <Github className="w-3.5 h-3.5" /> Code
                      </a>
                    ) : (
                      <span className="text-xs text-brand-muted flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" /> Private code
                      </span>
                    )}
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-brand-muted hover:text-brand-dark flex items-center gap-1 transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Demo
                      </a>
                    )}
                  </div>

                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF9F6] border border-border group-hover:bg-brand-dark group-hover:text-white group-hover:border-brand-dark text-xs font-semibold text-brand-dark transition"
                  >
                    Case Study <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {canExpand && (
          <div className="text-center">
            <button
              type="button"
              aria-expanded={showAllProjects}
              aria-controls="project-list"
              onClick={toggleProjects}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-border bg-white text-sm font-semibold text-brand-dark hover:border-brand-dark transition"
            >
              {showAllProjects ? 'Show fewer' : `More projects (${projects.length - PROJECT_LIMIT})`}
              <ChevronDown className={`w-4 h-4 transition ${showAllProjects ? 'rotate-180' : ''}`} />
            </button>
          </div>
        )}
      </section>

      {/* 4. Experience & Skills Section (Editorial Table) */}
      <section id="experience" className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border">
          <div data-reveal>
            <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">
              Career Timeline
            </span>
            <h2 className="text-4xl sm:text-5xl font-display font-extrabold tracking-tight text-brand-dark mt-1 uppercase">
              Experience & Skills
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-brand-muted max-w-sm sm:text-right">
            Track record across enterprise internships, contract engineering, and government platforms.
          </p>
        </div>

        {noMatch(filteredExperiences, 'No experience matches the selected skills.')}

        <div className="bg-white rounded-3xl border border-border divide-y divide-border overflow-hidden shadow-sm empty:hidden">
          {filteredExperiences.map((exp) => (
            <div
              key={exp.id}
              data-reveal className="p-6 sm:p-8 hover:bg-[#FAF9F6] transition flex flex-col md:flex-row md:items-start justify-between gap-6"
            >
              {/* Year column */}
              <div className="shrink-0 w-32 font-mono text-xs font-bold text-warm-orange">
                {exp.startDate.substring(0, 7)} — {exp.endDate ? exp.endDate.substring(0, 7) : 'Present'}
              </div>

              {/* Role & Company */}
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-brand-dark">{exp.role}</h3>
                  <span className="text-xs text-brand-muted font-normal">at</span>
                  <span className="text-xs font-semibold text-brand-dark px-2.5 py-0.5 rounded-full bg-surface-elevated border border-border">
                    {exp.company}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-brand-muted leading-relaxed">
                  {exp.description}
                </p>

                {/* Highlights bullet points */}
                {exp.highlights && exp.highlights.length > 0 && (
                  <ul className="space-y-1 pt-2">
                    {exp.highlights.slice(0, 2).map((item, idx) => (
                      <li key={idx} className="text-xs text-brand-muted flex items-start gap-2">
                        <span className="text-warm-orange mt-0.5 font-bold">›</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <ImageGallery variant="strip" images={exp.imageUrls} alt={`${exp.role} at ${exp.company}`} />
              </div>

              {/* Technology Tags */}
              <div className="md:w-64 flex flex-wrap gap-1.5 md:justify-end">
                {exp.skillIds.slice(0, 4).map((sId) => {
                  const s = skills.find((item) => item.id === sId);
                  if (!s) return null;
                  return (
                    <span
                      key={sId}
                      className="px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-border text-[11px] font-mono text-brand-muted"
                    >
                      {s.name}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Licenses & Certifications */}
      <section id="certifications" className="space-y-8">
        <div data-reveal className="pb-4 border-b border-border">
          <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">
            Credentials
          </span>
          <h2 className="text-4xl sm:text-5xl font-display font-extrabold tracking-tight text-brand-dark mt-1 uppercase">
            Certifications
          </h2>
        </div>

        {noMatch(filteredCertifications, 'No certifications match the selected skills.')}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 items-start gap-6 empty:hidden">
          {filteredCertifications.map((cert) => (
            <div
              key={cert.id}
              data-reveal className="bg-white p-6 rounded-3xl border border-border hover:border-brand-dark transition shadow-sm space-y-3"
            >
              {cert.certificateImageUrl && <ImageGallery variant="cover" images={[cert.certificateImageUrl]} alt={cert.name} />}
              <div className="flex items-center justify-between text-xs text-brand-muted font-mono">
                <span>{cert.issueDate}</span>
                <Award className="w-4 h-4 text-warm-amber" />
              </div>
              <h4 className="text-sm font-bold text-brand-dark leading-snug">{cert.name}</h4>
              <p className="text-xs text-brand-muted">{cert.issuer}</p>
              {cert.credentialUrl && (
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-dark hover:text-warm-orange transition"
                >
                  View credential <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
