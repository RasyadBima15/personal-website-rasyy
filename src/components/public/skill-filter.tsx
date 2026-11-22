'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Github, ExternalLink, Calendar, Building2, Award, X, Sparkles } from 'lucide-react';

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
  skillIds: string[];
}

interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialUrl: string | null;
  skillIds: string[];
}

export function SkillFilter({
  skills,
  projects,
  experiences,
  certifications,
}: {
  skills: Skill[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  certifications: CertificationItem[];
}) {
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);

  const activeSkill = skills.find((s) => s.id === selectedSkillId);

  const filteredProjects = selectedSkillId
    ? projects.filter((p) => p.skillIds.includes(selectedSkillId))
    : projects;

  const filteredExperiences = selectedSkillId
    ? experiences.filter((e) => e.skillIds.includes(selectedSkillId))
    : experiences;

  const filteredCertifications = selectedSkillId
    ? certifications.filter((c) => c.skillIds.includes(selectedSkillId))
    : certifications;

  return (
    <div className="space-y-24">
      
      {/* 1. Core Competencies / Services Section ("I CAN HELP YOU WITH") */}
      <section id="competencies" className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-border">
          <div>
            <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">
              Areas of Expertise
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-brand-dark mt-1 uppercase">
              I Can Help You With
            </h2>
          </div>
          <p className="text-sm text-brand-muted max-w-md">
            Production-grade software engineering blending robust backend infrastructure with specialized AI integrations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-7 rounded-3xl border border-border shadow-sm space-y-3 relative group hover:border-brand-dark transition">
            <span className="text-3xl font-display font-bold text-border-strong group-hover:text-warm-orange transition">
              / 01
            </span>
            <h3 className="text-base font-bold text-brand-dark">LLM & RAG Pipelines</h3>
            <p className="text-xs text-brand-muted leading-relaxed">
              Domain-specific knowledge retrieval, custom embeddings, vector stores, and prompt-engineered agentic workflows.
            </p>
          </div>

          <div className="bg-white p-7 rounded-3xl border border-border shadow-sm space-y-3 relative group hover:border-brand-dark transition">
            <span className="text-3xl font-display font-bold text-border-strong group-hover:text-warm-orange transition">
              / 02
            </span>
            <h3 className="text-base font-bold text-brand-dark">Backend & High-Throughput APIs</h3>
            <p className="text-xs text-brand-muted leading-relaxed">
              FastAPI, Node.js, and Python services optimized for sub-50ms latency, secure authentication, and REST standards.
            </p>
          </div>

          <div className="bg-white p-7 rounded-3xl border border-border shadow-sm space-y-3 relative group hover:border-brand-dark transition">
            <span className="text-3xl font-display font-bold text-border-strong group-hover:text-warm-orange transition">
              / 03
            </span>
            <h3 className="text-base font-bold text-brand-dark">Asynchronous Worker Queues</h3>
            <p className="text-xs text-brand-muted leading-relaxed">
              Background job processing, web scraping, and scheduled tasks using Celery, Redis, and n8n workflow automation.
            </p>
          </div>

          <div className="bg-white p-7 rounded-3xl border border-border shadow-sm space-y-3 relative group hover:border-brand-dark transition">
            <span className="text-3xl font-display font-bold text-border-strong group-hover:text-warm-orange transition">
              / 04
            </span>
            <h3 className="text-base font-bold text-brand-dark">Relational Architecture</h3>
            <p className="text-xs text-brand-muted leading-relaxed">
              PostgreSQL & MySQL schema design, M:N relations, index optimization, and reliable migration strategies.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Interactive Skills Filter Bar */}
      <div className="bg-white rounded-3xl border border-border p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-brand-muted">
            Cross-Domain Skill Cross-Filter
          </span>
          {selectedSkillId && (
            <button
              onClick={() => setSelectedSkillId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-warm-orange hover:text-amber-700 transition"
            >
              <X className="w-3.5 h-3.5" /> Clear Filter
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => {
            const isSelected = selectedSkillId === skill.id;
            return (
              <button
                key={skill.id}
                onClick={() => setSelectedSkillId(isSelected ? null : skill.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
                  isSelected
                    ? 'bg-brand-dark text-white font-semibold shadow-sm'
                    : 'bg-[#FAF9F6] text-brand-dark border border-border hover:border-brand-dark'
                }`}
              >
                {skill.name}
              </button>
            );
          })}
        </div>

        {activeSkill && (
          <div className="text-xs font-mono text-brand-dark pt-1">
            Active Filter: <span className="font-bold underline text-warm-orange">{activeSkill.name}</span> ({activeSkill.category}) — isolated {filteredProjects.length} projects, {filteredExperiences.length} experiences.
          </div>
        )}
      </div>

      {/* 3. Recent Featured Projects */}
      <section id="projects" className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border">
          <div>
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredProjects.map((project, idx) => (
            <div
              key={project.id}
              className="bg-white rounded-4xl border border-border overflow-hidden shadow-sm hover:shadow-md hover:border-brand-dark transition duration-300 flex flex-col group"
            >
              {/* Project Image */}
              <div className="relative aspect-[16/10] w-full bg-surface-elevated overflow-hidden">
                {project.architectureImageUrl ? (
                  <Image
                    src={project.architectureImageUrl}
                    alt={project.title}
                    fill
                    className="object-cover group-hover:scale-105 transition duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-mono text-xs text-brand-muted">
                    Technical Architectural Diagram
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
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-brand-muted hover:text-brand-dark flex items-center gap-1 transition"
                      >
                        <Github className="w-3.5 h-3.5" /> Code
                      </a>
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
      </section>

      {/* 4. Experience & Skills Section (Editorial Table) */}
      <section id="experience" className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border">
          <div>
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

        <div className="bg-white rounded-3xl border border-border divide-y divide-border overflow-hidden shadow-sm">
          {filteredExperiences.map((exp) => (
            <div
              key={exp.id}
              className="p-6 sm:p-8 hover:bg-[#FAF9F6] transition flex flex-col md:flex-row md:items-start justify-between gap-6"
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
        <div className="pb-4 border-b border-border">
          <span className="text-xs font-mono font-semibold tracking-widest text-warm-orange uppercase">
            Credentials
          </span>
          <h2 className="text-4xl sm:text-5xl font-display font-extrabold tracking-tight text-brand-dark mt-1 uppercase">
            Certifications
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCertifications.map((cert) => (
            <div
              key={cert.id}
              className="bg-white p-6 rounded-3xl border border-border hover:border-brand-dark transition shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between text-xs text-brand-muted font-mono">
                <span>{cert.issueDate}</span>
                <Award className="w-4 h-4 text-warm-amber" />
              </div>
              <h4 className="text-sm font-bold text-brand-dark leading-snug">{cert.name}</h4>
              <p className="text-xs text-brand-muted">{cert.issuer}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
