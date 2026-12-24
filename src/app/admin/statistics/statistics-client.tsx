'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { saveStatsAction } from '@/actions/stats';
import { MAX_STATS, type Stats } from '@/lib/stats';

const inputClass = 'w-full px-3 py-2 rounded-xl border border-border text-xs text-brand-dark';
const iconClass = 'p-1.5 rounded-lg border border-border text-brand-muted hover:text-brand-dark disabled:opacity-30';

export function StatisticsClient({ initialContent }: { initialContent: Stats }) {
  // A stable id per card keeps inputs attached to the right card while reordering
  const [cards, setCards] = useState(() => initialContent.cards.map((card, id) => ({ ...card, id })));
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  const update = (id: number, field: 'value' | 'label' | 'description', value: string) =>
    setCards(cards.map((c) => (c.id === id ? { ...c, [field]: value } : c)));

  const move = (index: number, step: -1 | 1) => {
    const next = [...cards];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setCards(next);
  };

  const addCard = () => setCards([...cards, { id: Math.max(-1, ...cards.map((c) => c.id)) + 1, value: '', label: '', description: '' }]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage('');
    try {
      await saveStatsAction({ cards: cards.map(({ value, label, description }) => ({ value, label, description })) });
      setMessage('Saved.');
    } catch (err) {
      console.error('Failed to save statistics content:', err);
      setMessage('Failed to save. Make sure every number and label is filled in.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-4">
      {cards.map((card, index) => (
        <div key={card.id} className="p-5 rounded-2xl bg-white border border-border space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-brand-dark">Card {index + 1}</span>
            <div className="flex gap-1.5">
              <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)} className={iconClass}>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button type="button" aria-label="Move down" disabled={index === cards.length - 1} onClick={() => move(index, 1)} className={iconClass}>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button type="button" aria-label="Delete card" onClick={() => setCards(cards.filter((c) => c.id !== card.id))} className={`${iconClass} hover:text-red-600`}>
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <input required maxLength={12} placeholder="Number, e.g. 5 or 1,200+" value={card.value} onChange={(e) => update(card.id, 'value', e.target.value)} className={inputClass} />
          <input required maxLength={40} placeholder="Label" value={card.label} onChange={(e) => update(card.id, 'label', e.target.value)} className={inputClass} />
          <input maxLength={80} placeholder="Short description (optional)" value={card.description} onChange={(e) => update(card.id, 'description', e.target.value)} className={inputClass} />
        </div>
      ))}

      {cards.length === 0 && <p className="text-xs text-brand-muted">No cards. The statistics box is hidden on the home page.</p>}

      <button
        type="button"
        onClick={addCard}
        disabled={cards.length >= MAX_STATS}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-border bg-white text-xs font-semibold text-brand-dark disabled:opacity-40"
      >
        <Plus className="w-3.5 h-3.5" /> Add card ({cards.length}/{MAX_STATS})
      </button>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={isSaving} className="px-6 py-2.5 rounded-full bg-brand-dark text-white text-xs font-semibold hover:bg-neutral-800 transition disabled:opacity-50">
          {isSaving ? 'Saving...' : 'Save'}
        </button>
        <span role="status" className="text-xs text-brand-muted">{message}</span>
      </div>
    </form>
  );
}
