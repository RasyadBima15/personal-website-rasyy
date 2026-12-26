'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const LIMIT = 3;

/** Bullet points of an experience. Shows the first few, unless `showAll` is set or the visitor opens the rest. */
export function HighlightList({ items, label, showAll }: { items: string[]; label: string; showAll: boolean }) {
  const [expanded, setExpanded] = useState(false);
  if (items.length === 0) return null;
  const visible = showAll || expanded ? items : items.slice(0, LIMIT);

  return (
    <div className="space-y-2 pt-2">
      <ul className="space-y-1">
        {visible.map((item, idx) => (
          <li key={idx} className="text-xs text-brand-muted flex items-start gap-2">
            <span className="text-warm-orange mt-0.5 font-bold">›</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
      {!showAll && items.length > LIMIT && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={`${expanded ? 'Show fewer' : 'Show more'} points for ${label}`}
          onClick={() => setExpanded(!expanded)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-dark hover:text-warm-orange transition"
        >
          {expanded ? 'Show fewer' : `Show more (${items.length - LIMIT})`}
          <ChevronDown className={`w-3.5 h-3.5 transition ${expanded ? 'rotate-180' : ''}`} />
        </button>
      )}
    </div>
  );
}
