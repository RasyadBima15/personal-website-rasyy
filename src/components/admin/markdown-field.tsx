'use client';

import { useState } from 'react';
import { MarkdownContent } from '@/components/markdown-content';

export function MarkdownField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [isPreview, setIsPreview] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-1">
        <span className="text-brand-dark font-semibold">{label}</span>
        <div className="flex gap-1">
          {(['Write', 'Preview'] as const).map((tab) => {
            const isActive = isPreview === (tab === 'Preview');
            return (
              <button
                key={tab}
                type="button"
                aria-pressed={isActive}
                onClick={() => setIsPreview(tab === 'Preview')}
                className={`px-3 py-1 rounded-full border transition ${
                  isActive
                    ? 'bg-brand-dark border-brand-dark text-white'
                    : 'border-border text-brand-muted hover:text-brand-dark'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {isPreview ? (
        <div className="p-5 min-h-60 max-h-96 overflow-y-auto border border-border rounded-xl font-sans">
          <MarkdownContent>{value || '*Nothing to preview yet.*'}</MarkdownContent>
        </div>
      ) : (
        <textarea
          aria-label={label}
          rows={12}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition font-mono"
        />
      )}
    </div>
  );
}
