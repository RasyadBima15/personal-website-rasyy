'use client';

import { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';

interface Option {
  id: string;
  label: string;
  sublabel?: string;
}

export function RelationalCombobox({
  title,
  options,
  selectedIds,
  onChange,
}: {
  title: string;
  options: Option[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const [search, setSearch] = useState('');

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase())
  );

  const toggleOption = (id: string) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-mono font-bold text-slate-300">
        {title} ({selectedIds.length} attached)
      </label>

      {/* Selected tags */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pb-1">
          {selectedIds.map((id) => {
            const opt = options.find((o) => o.id === id);
            if (!opt) return null;
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan text-xs font-mono"
              >
                {opt.label}
                <button
                  type="button"
                  onClick={() => toggleOption(id)}
                  className="hover:text-red-400 p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Search Input */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={`Search ${title.toLowerCase()}...`}
        className="w-full px-3 py-2 bg-surface-elevated border border-border rounded-lg text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-accent-cyan transition"
      />

      {/* Options List */}
      <div className="max-h-40 overflow-y-auto border border-border/80 rounded-lg bg-surface-elevated divide-y divide-border/40">
        {filtered.length === 0 ? (
          <p className="p-3 text-xs font-mono text-slate-500 text-center">No matching options</p>
        ) : (
          filtered.map((opt) => {
            const isSelected = selectedIds.includes(opt.id);
            return (
              <button
                type="button"
                key={opt.id}
                onClick={() => toggleOption(opt.id)}
                className="w-full flex items-center justify-between p-2.5 text-left text-xs font-mono hover:bg-slate-700/60 transition"
              >
                <div>
                  <span className={isSelected ? 'text-accent-cyan font-bold' : 'text-slate-200'}>
                    {opt.label}
                  </span>
                  {opt.sublabel && (
                    <span className="text-[10px] text-slate-500 ml-2">({opt.sublabel})</span>
                  )}
                </div>
                {isSelected ? (
                  <Check className="w-4 h-4 text-accent-cyan shrink-0" />
                ) : (
                  <Plus className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
