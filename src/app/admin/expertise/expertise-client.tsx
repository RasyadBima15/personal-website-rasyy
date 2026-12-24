'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { saveExpertiseAction } from '@/actions/expertise';
import { MAX_CARDS, type Expertise } from '@/lib/expertise';

const inputClass = 'w-full px-3 py-2 rounded-xl border border-border text-xs text-brand-dark';
const iconClass = 'p-1.5 rounded-lg border border-border text-brand-muted hover:text-brand-dark disabled:opacity-30';

export function ExpertiseClient({ initialContent }: { initialContent: Expertise }) {
  const [title, setTitle] = useState(initialContent.title);
  const [intro, setIntro] = useState(initialContent.intro);
  // A stable id per card keeps inputs attached to the right card while reordering
  const [cards, setCards] = useState(() => initialContent.cards.map((card, id) => ({ ...card, id })));
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');

  const update = (id: number, field: 'title' | 'description', value: string) =>
    setCards(cards.map((c) => (c.id === id ? { ...c, [field]: value } : c)));

  const move = (index: number, step: -1 | 1) => {
    const next = [...cards];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setCards(next);
  };

  const addCard = () => setCards([...cards, { id: Math.max(-1, ...cards.map((c) => c.id)) + 1, title: '', description: '' }]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage('');
    try {
      await saveExpertiseAction({ title, intro, cards: cards.map(({ title, description }) => ({ title, description })) });
      setMessage('Saved.');
    } catch (err) {
      console.error('Failed to save expertise content:', err);
      setMessage('Failed to save. Make sure every title is filled in.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <div className="p-5 rounded-2xl bg-white border border-border space-y-3">
        <label className="block text-sm font-bold text-brand-dark">
          Section title
          <input required maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} className={`${inputClass} mt-1 font-normal`} />
        </label>
        <label className="block text-sm font-bold text-brand-dark">
          Intro paragraph
          <textarea rows={2} maxLength={300} value={intro} onChange={(e) => setIntro(e.target.value)} className={`${inputClass} mt-1 font-normal`} />
        </label>
      </div>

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
          <input required maxLength={80} placeholder="Title" value={card.title} onChange={(e) => update(card.id, 'title', e.target.value)} className={inputClass} />
          <textarea rows={3} maxLength={300} placeholder="Description" value={card.description} onChange={(e) => update(card.id, 'description', e.target.value)} className={inputClass} />
        </div>
      ))}

      {cards.length === 0 && <p className="text-xs text-brand-muted">No cards. The section is hidden on the home page.</p>}

      <button
        type="button"
        onClick={addCard}
        disabled={cards.length >= MAX_CARDS}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-border bg-white text-xs font-semibold text-brand-dark disabled:opacity-40"
      >
        <Plus className="w-3.5 h-3.5" /> Add card ({cards.length}/{MAX_CARDS})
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
