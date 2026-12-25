'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

export function SiteNav({ showExpertise, aiMatcherEnabled }: { showExpertise: boolean; aiMatcherEnabled: boolean }) {
  const pathname = usePathname();
  const [activeId, setActiveId] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const items = [
    { id: 'hero', label: 'Home', show: true },
    { id: 'competencies', label: 'Expertise', show: showExpertise },
    { id: 'projects', label: 'Projects', show: true },
    { id: 'experience', label: 'Experience', show: true },
    { id: 'certifications', label: 'Certifications', show: true },
    { id: 'education', label: 'Education', show: true },
    { id: 'honors', label: 'Honors & Awards', show: true },
    { id: 'ai-matcher', label: 'AI Matcher', show: aiMatcherEnabled },
  ].filter((item) => item.show);

  const ids = items.map((item) => item.id).join(',');

  // The active section is the lowest one whose top has passed the upper third of the screen
  useEffect(() => {
    const update = () => {
      let current = '';
      let currentTop = -Infinity;
      for (const id of ids.split(',')) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= window.innerHeight * 0.35 && top > currentTop) {
          current = id;
          currentTop = top;
        }
      }
      setActiveId(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ids, pathname]);

  const links = (className: string) =>
    items.map((item) => (
      <Link
        key={item.id}
        href={`/#${item.id}`}
        onClick={() => setIsOpen(false)}
        aria-current={activeId === item.id ? 'true' : undefined}
        className={`${className} transition hover:text-brand-dark ${
          activeId === item.id ? 'text-brand-dark font-semibold' : 'text-brand-muted'
        }`}
      >
        {item.label}
      </Link>
    ));

  return (
    <>
      <nav className="hidden lg:flex items-center gap-5 xl:gap-7 whitespace-nowrap text-sm font-medium">{links('')}</nav>

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
        className="lg:hidden order-last ml-3 p-2 rounded-full border border-border text-brand-dark"
      >
        {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
      </button>

      {isOpen && (
        <nav className="lg:hidden absolute top-full inset-x-0 bg-background border-b border-border shadow-sm px-6 py-3 flex flex-col text-sm font-medium">
          {links('py-2.5')}
        </nav>
      )}
    </>
  );
}
