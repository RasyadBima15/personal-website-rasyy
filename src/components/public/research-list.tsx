import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ProjectStory } from '@/lib/project-story';

type Research = Pick<ProjectStory, 'researchTitle' | 'researchContext' | 'researchQuestion' | 'researchScope' | 'researchMethod' | 'researchFinding'> & { slug: string };

/** Projects that are also research, below Education. A project is listed when its paper or thesis title is filled in. */
export function ResearchList({ items }: { items: Research[] }) {
  if (items.length === 0) return null;

  return (
    <div className="space-y-4">
      <h4 data-reveal className="text-lg font-display font-bold text-brand-dark uppercase">Research</h4>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {items.map((item) => (
          <article key={item.slug} data-reveal className="bg-white rounded-3xl border border-border p-6 shadow-sm flex flex-col gap-4">
            <div className="space-y-2">
              {item.researchContext && (
                <p className="text-xs font-mono text-warm-orange font-semibold">{item.researchContext}</p>
              )}
              <h5 className="text-base font-bold text-brand-dark leading-snug">{item.researchTitle}</h5>
            </div>
            <dl className="space-y-3 text-xs text-brand-dark leading-relaxed">
              {item.researchQuestion && (
                <div>
                  <dt className="font-bold">Question</dt>
                  <dd>{item.researchQuestion}</dd>
                </div>
              )}
              {item.researchScope && (
                <div>
                  <dt className="font-bold">Scope</dt>
                  <dd>{item.researchScope}</dd>
                </div>
              )}
              {item.researchMethod && (
                <div>
                  <dt className="font-bold">Method</dt>
                  <dd>{item.researchMethod}</dd>
                </div>
              )}
              {item.researchFinding && (
                <div>
                  <dt className="font-bold">Findings</dt>
                  <dd>{item.researchFinding}</dd>
                </div>
              )}
            </dl>
            <Link
              href={`/projects/${item.slug}`}
              aria-label={`Case study: ${item.researchTitle}`}
              className="mt-auto self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF9F6] border border-border text-xs font-semibold text-brand-dark hover:bg-brand-dark hover:text-white hover:border-brand-dark transition"
            >
              Case Study <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
