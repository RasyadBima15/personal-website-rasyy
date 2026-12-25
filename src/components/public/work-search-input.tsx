'use client';

import { useRef, useState } from 'react';
import { Search, X } from 'lucide-react';

interface SkillOption {
  id: string;
  name: string;
  category: string;
}

// Search box with our own suggestion panel (the browser's <datalist> popup cannot be styled)
export function WorkSearchInput({
  skills,
  value,
  onChange,
  selected,
  onSelectedChange,
}: {
  skills: SkillOption[];
  value: string;
  onChange: (value: string) => void;
  selected: string[];
  onSelectedChange: (selected: string[]) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const needle = value.trim().toLowerCase();
  const suggestions = !needle
    ? skills
    : skills.filter((s) => `${s.name} ${s.category}`.toLowerCase().includes(needle));
  const categories = Array.from(new Set(suggestions.map((s) => s.category)));

  const has = (term: string) => selected.some((t) => t.toLowerCase() === term.toLowerCase());
  const remove = (term: string) => onSelectedChange(selected.filter((t) => t !== term));

  // The panel stays open so several skills can be picked in a row
  const toggle = (name: string) => {
    onSelectedChange(has(name) ? selected.filter((t) => t.toLowerCase() !== name.toLowerCase()) : [...selected, name]);
    onChange('');
    inputRef.current?.focus();
  };

  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setIsOpen(false);
      }}
    >
      {/* Looks like one input: the picked terms sit inside it as removable tags */}
      <div
        onClick={() => inputRef.current?.focus()}
        className="flex flex-wrap items-center gap-2 min-h-[2.8rem] pl-4 pr-2 py-1.5 rounded-3xl border border-border bg-[#FAF9F6] focus-within:bg-white focus-within:border-brand-dark transition cursor-text"
      >
        <Search className="w-4 h-4 shrink-0 text-brand-muted" />

        {selected.map((term) => (
          <span key={term} className="inline-flex items-center gap-1 pl-3 pr-1.5 py-1 rounded-full bg-brand-dark text-white text-xs font-medium">
            {term}
            <button type="button" onClick={() => remove(term)} aria-label={`Remove ${term}`} className="p-0.5 rounded-full hover:bg-white/20 transition">
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}

        <input
          ref={inputRef}
          id="work-search"
          type="text"
          role="combobox"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && value.trim()) {
              if (!has(value.trim())) onSelectedChange([...selected, value.trim()]);
              onChange('');
            }
            if (e.key === 'Backspace' && !value && selected.length) remove(selected[selected.length - 1]);
          }}
          onFocus={() => setIsOpen(true)}
          onClick={() => setIsOpen(true)}
          placeholder={selected.length ? 'Add another...' : 'Try Python, LLM, or dashboard...'}
          autoComplete="off"
          aria-expanded={isOpen}
          aria-controls="work-search-panel"
          className="flex-1 min-w-[10rem] bg-transparent py-1 text-sm text-brand-dark focus:outline-none"
        />

        {(value || selected.length > 0) && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              onSelectedChange([]);
            }}
            className="px-2 py-1 text-xs font-semibold text-brand-muted hover:text-brand-dark transition"
          >
            Clear all
          </button>
        )}
      </div>

      {isOpen && (
        <div
          id="work-search-panel"
          // Keeps focus in the input while clicking inside the panel
          onMouseDown={(e) => e.preventDefault()}
          className="absolute z-30 top-full mt-2 inset-x-0 max-h-80 overflow-y-auto bg-white border border-border rounded-3xl shadow-lg p-5 space-y-4"
        >
          {categories.map((category) => (
            <div key={category} className="space-y-2">
              <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-warm-orange">{category}</p>
              <div className="flex flex-wrap gap-2">
                {suggestions
                  .filter((s) => s.category === category)
                  .map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggle(s.name)}
                      aria-pressed={has(s.name)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                        has(s.name)
                          ? 'bg-brand-dark text-white border-brand-dark'
                          : 'bg-[#FAF9F6] text-brand-dark border-border hover:border-brand-dark'
                      }`}
                    >
                      {s.name}
                    </button>
                  ))}
              </div>
            </div>
          ))}

          {suggestions.length === 0 && (
            <p className="text-xs text-brand-muted">No matching skill. The results below already follow your search.</p>
          )}
        </div>
      )}
    </div>
  );
}
