'use client';

import { ArrowUpRight, Github, Linkedin, Mail, FileText } from 'lucide-react';
import Image from 'next/image';

interface HeroProps {
  profileImageUrl?: string | null;
  fullName?: string | null;
  headline?: string | null;
  subheadline?: string | null;
  availabilityStatus?: string | null;
}

export function Hero({
  profileImageUrl,
  fullName,
  headline,
  subheadline,
  availabilityStatus,
}: HeroProps = {}) {
  const resolvedName = fullName || 'Rasyad Bimasatya';
  const resolvedHeadline = headline || 'Backend & AI Engineer';
  const resolvedSubheadline =
    subheadline ||
    'Specialized in LLM Systems, FastAPI Microservices, RAG Pipelines & High-Performance Cloud Architecture.';
  const resolvedStatus = availabilityStatus || 'Available for new opportunities';
  const firstName = resolvedName.split(' ')[0] || 'Rasyad';

  return (
    <section id="hero" className="relative pt-6 pb-20 overflow-hidden hero-glow">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        
        {/* Top Serif Greeting: "Hey," on left, "there" on right with head situated in-between */}
        <div className="relative z-0 max-w-[285px] sm:max-w-2xl md:max-w-5xl mx-auto flex items-baseline justify-between px-1 sm:px-6 md:px-14 lg:px-20 pt-4 sm:pt-6 select-none pointer-events-none">
          <span className="font-serif italic text-4xl sm:text-6xl md:text-8xl lg:text-9xl text-brand-dark/90 tracking-tight">
            Hey,
          </span>
          <span className="font-serif italic text-4xl sm:text-6xl md:text-8xl lg:text-9xl text-brand-dark/90 tracking-tight">
            there
          </span>
        </div>

        {/* Central Composition with Portrait & Headlines */}
        <div className="relative -mt-10 sm:-mt-16 md:-mt-24 lg:-mt-32 xl:-mt-36 flex flex-col items-center">
          
          {/* Main Portrait Figure - Centered on mobile, shifted slightly to the left on desktop for optical balance */}
          <div className="relative z-10 w-60 sm:w-72 md:w-88 lg:w-[400px] xl:w-[420px] aspect-[3/4] flex items-end justify-center translate-x-0 md:-translate-x-8 lg:-translate-x-6">
            <div className="relative w-full h-full [mask-image:linear-gradient(to_bottom,black_65%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_65%,transparent_100%)]">
              <Image
                src={
                  profileImageUrl ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85'
                }
                alt={resolvedName}
                fill
                priority
                className="object-contain object-bottom contrast-105 transition hover:scale-102 duration-500"
              />
            </div>
          </div>

          {/* Left Floating Element: Available Badge + Huge "I AM RASYAD" */}
          <div className="md:absolute md:left-0 md:bottom-6 z-20 text-center md:text-left -mt-6 md:mt-0 max-w-xs">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 border border-border shadow-sm text-xs font-medium text-brand-dark mb-3 sm:mb-4 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-warm-orange animate-pulse" />
              <span>{resolvedStatus}</span>
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[0.9] tracking-tighter text-brand-dark uppercase">
              I AM<br />
              {firstName}
            </h1>
          </div>

          {/* Right Floating Element: Role Headline + Description */}
          <div className="md:absolute md:right-0 lg:-right-2 md:bottom-6 z-20 text-center md:text-right mt-5 md:mt-0 max-w-xs sm:max-w-sm lg:max-w-[360px] flex flex-col items-center md:items-end">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-[0.92] tracking-tighter text-brand-dark uppercase order-1 md:order-2">
              {resolvedHeadline.includes('&') ? (
                <>
                  {resolvedHeadline.split('&')[0]}&<br />
                  {resolvedHeadline.split('&')[1]}
                </>
              ) : (
                resolvedHeadline
              )}
            </h2>

            <p className="text-xs sm:text-sm text-brand-muted font-normal leading-relaxed mt-3 md:mt-0 md:mb-4 max-w-sm order-2 md:order-1">
              {resolvedSubheadline}
            </p>
          </div>
        </div>

        {/* Quick Action Bar Under Hero */}
        <div className="mt-12 sm:mt-14 pt-8 border-t border-border/80 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs font-semibold uppercase tracking-wider text-brand-muted">
            <span>Socials</span>
            <div className="h-4 w-px bg-border hidden sm:block" />
            <a
              href="https://github.com/rasyad"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-brand-dark hover:text-warm-orange transition"
            >
              <Github className="w-4 h-4" /> GitHub
            </a>
            <a
              href="https://linkedin.com/in/rasyad"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-brand-dark hover:text-warm-orange transition"
            >
              <Linkedin className="w-4 h-4" /> LinkedIn
            </a>
            <a
              href="mailto:rasyadbimasatya04@gmail.com"
              className="flex items-center gap-1.5 text-brand-dark hover:text-warm-orange transition"
            >
              <Mail className="w-4 h-4" /> Email
            </a>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <a
              href="/api/v1/resume.json"
              target="_blank"
              className="w-full sm:w-auto text-center inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white border border-border hover:border-brand-dark text-xs font-semibold text-brand-dark transition shadow-sm"
            >
              <FileText className="w-3.5 h-3.5" /> View JSON Resume
            </a>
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
