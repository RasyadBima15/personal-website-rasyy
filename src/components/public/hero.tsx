'use client';

import { ArrowUpRight, Github, Linkedin, Mail, FileText } from 'lucide-react';
import Image from 'next/image';
import { toMediaUrl } from '@/lib/media';

interface HeroProps {
  profileImageUrl?: string | null;
  fullName?: string | null;
  headline?: string | null;
  subheadline?: string | null;
  availabilityStatus?: string | null;
  resumeUrl?: string | null;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  email?: string | null;
}

export function Hero({
  profileImageUrl,
  fullName,
  headline,
  subheadline,
  availabilityStatus,
  resumeUrl,
  githubUrl,
  linkedinUrl,
  email,
}: HeroProps = {}) {
  const resolvedName = fullName || 'Rasyad Bimasatya';
  const resolvedHeadline = headline || 'Backend & AI Engineer';
  const resolvedSubheadline =
    subheadline ||
    'Specialized in LLM Systems, FastAPI Microservices, RAG Pipelines & High-Performance Cloud Architecture.';
  const resolvedStatus = availabilityStatus || 'Available for new opportunities';
  const firstName = resolvedName.split(' ')[0] || 'Rasyad';

  return (
    <section id="hero" className="relative pt-6 pb-8 overflow-hidden hero-glow">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        
        {/* Central Composition with Portrait & Headlines */}
        <div className="relative mt-4 sm:mt-5 md:mt-6 xl:mt-2 flex flex-col items-center">
          
          {/* Main Portrait Figure - centred at every width */}
          <div className="relative z-10 w-60 sm:w-72 md:w-64 lg:w-80 xl:w-[360px] aspect-[4/5] flex items-end justify-center">
            {/* Serif greeting, anchored to the portrait so it sits just above the ears at every width.
                bottom-[69%] = 31% from the top of the 4:5 frame. It comes before the image, so the head stays in front. */}
            <div className="absolute bottom-[69%] inset-x-0 select-none pointer-events-none">
              <span className="hero-in-left right-[79%] absolute bottom-0 font-serif italic text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-brand-dark/90 tracking-tight">
                Hey,
              </span>
              <span className="hero-in-right left-[79%] absolute bottom-0 font-serif italic text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-brand-dark/90 tracking-tight">
                there
              </span>
            </div>
            {/* No stock fallback: without an uploaded photo the frame stays empty */}
            {profileImageUrl && (
                <div className="relative w-full h-full [mask-image:linear-gradient(to_bottom,black_70%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_70%,transparent_100%)]">
                <Image
                  src={toMediaUrl(profileImageUrl)}
                  alt={resolvedName}
                  fill
                  // Matches the frame widths above
                  sizes="(min-width: 1280px) 360px, (min-width: 1024px) 320px, (min-width: 768px) 256px, (min-width: 640px) 288px, 240px"
                  priority
                  className="object-cover object-top contrast-105 transition hover:scale-102 duration-500"
                />
                </div>
            )}
          </div>

          {/* Left Floating Element: Available Badge + Huge "I AM RASYAD" */}
          <div className="md:absolute md:left-0 md:bottom-6 z-20 text-center md:text-left -mt-6 md:mt-0 max-w-xs">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 border border-border shadow-sm text-xs font-medium text-brand-dark mb-3 sm:mb-4 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-warm-orange animate-pulse" />
              <span>{resolvedStatus}</span>
            </div>

            <h1 style={{ animationDelay: '0.5s' }} className="hero-in-up font-display font-extrabold text-4xl sm:text-5xl md:text-4xl lg:text-6xl leading-[0.9] tracking-tighter text-brand-dark uppercase">
              I AM<br />
              {firstName}
            </h1>
          </div>

          {/* Right Floating Element: Role Headline + Description */}
          <div className="md:absolute md:right-0 md:bottom-6 z-20 text-center md:text-right mt-5 md:mt-0 max-w-xs sm:max-w-sm md:max-w-[220px] lg:max-w-[300px] xl:max-w-[350px] flex flex-col items-center md:items-end">
            <h2 style={{ animationDelay: '0.9s' }} className="hero-in-up font-display font-extrabold text-3xl sm:text-4xl md:text-3xl lg:text-5xl leading-[0.92] tracking-tighter text-brand-dark uppercase order-1 md:order-2">
              {resolvedHeadline.includes('&') ? (
                <>
                  {resolvedHeadline.split('&')[0]}&<br />
                  {resolvedHeadline.split('&')[1]}
                </>
              ) : (
                resolvedHeadline
              )}
            </h2>

            <p className="text-xs lg:text-sm text-brand-muted font-normal leading-relaxed mt-3 md:mt-0 md:mb-4 max-w-sm order-2 md:order-1">
              {resolvedSubheadline}
            </p>
          </div>
        </div>

        {/* Quick Action Bar Under Hero */}
        <div className="mt-12 sm:mt-14 pt-8 border-t border-border/80 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs font-semibold uppercase tracking-wider text-brand-muted">
            <span>Socials</span>
            <div className="h-4 w-px bg-border hidden sm:block" />
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-brand-dark hover:text-warm-orange transition"
              >
                <Github className="w-4 h-4" /> GitHub
              </a>
            )}
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-brand-dark hover:text-warm-orange transition"
              >
                <Linkedin className="w-4 h-4" /> LinkedIn
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-1.5 text-brand-dark hover:text-warm-orange transition"
              >
                <Mail className="w-4 h-4" /> Email
              </a>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto text-center inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white border border-border hover:border-brand-dark text-xs font-semibold text-brand-dark transition shadow-sm"
              >
                <FileText className="w-3.5 h-3.5" /> View CV (PDF)
              </a>
            )}
            <a
              href="#projects"
              className="w-full sm:w-auto text-center inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-brand-dark hover:bg-neutral-800 text-xs font-semibold text-white transition shadow-sm"
            >
              Explore Works <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
