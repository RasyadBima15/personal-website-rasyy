'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { toMediaUrl } from '@/lib/media';

const navClass = 'absolute top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 text-brand-dark hover:bg-white';

/** Full-screen image viewer. Closed while `index` is null. */
export function Lightbox({
  images,
  alt,
  index,
  onChange,
}: {
  images: { url: string; caption?: string }[];
  alt: string;
  index: number | null;
  onChange: (index: number | null) => void;
}) {
  const count = images.length;
  const isOpen = index !== null;
  const step = (by: number) => index !== null && onChange((index + by + count) % count);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onChange(null);
      if (e.key === 'ArrowLeft') onChange((index - 1 + count) % count);
      if (e.key === 'ArrowRight') onChange((index + 1) % count);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, count, onChange]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (index === null) return null;
  const image = images[index];

  // Rendered on the body so card animations (transforms) cannot trap the overlay
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      onClick={() => onChange(null)}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-3 bg-black/80 p-4"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={toMediaUrl(image.url)}
        alt={image.caption || `${alt} ${index + 1}`}
        onClick={(e) => e.stopPropagation()}
        className="max-w-full max-h-[80vh] object-contain rounded-xl bg-white"
      />
      {image.caption && <p className="max-w-2xl text-center text-sm text-white">{image.caption}</p>}
      <button type="button" aria-label="Close" autoFocus className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 text-brand-dark hover:bg-white">
        <X className="w-5 h-5" />
      </button>
      {count > 1 && (
        <>
          <button type="button" aria-label="Previous image" onClick={(e) => { e.stopPropagation(); step(-1); }} className={`${navClass} left-3`}>
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button type="button" aria-label="Next image" onClick={(e) => { e.stopPropagation(); step(1); }} className={`${navClass} right-3`}>
            <ChevronRight className="w-5 h-5" />
          </button>
          <span className="text-xs text-white">{index + 1} / {count}</span>
        </>
      )}
    </div>,
    document.body
  );
}
