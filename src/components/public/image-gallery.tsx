'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { toMediaUrl } from '@/lib/media';

const navClass = 'absolute top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 text-brand-dark hover:bg-white';

// Thumbnails that open a full-screen viewer. "cover" shows one wide image, "strip" a row of small ones.
export function ImageGallery({ images, alt, variant }: { images: string[]; alt: string; variant: 'cover' | 'strip' }) {
  const [open, setOpen] = useState<number | null>(null);
  const count = images.length;
  const step = (by: number) => setOpen((i) => (i === null ? i : (i + by + count) % count));

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open === null, count]); // eslint-disable-line react-hooks/exhaustive-deps

  if (count === 0) return null;

  return (
    <>
      <div className={variant === 'strip' ? 'flex flex-wrap gap-2 pt-2' : undefined}>
        {images.map((url, i) => (
          <button
            key={url}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`View image ${i + 1} of ${alt}`}
            className={`relative block overflow-hidden border border-border bg-[#FAF9F6] hover:border-brand-dark transition cursor-zoom-in ${
              variant === 'cover' ? 'w-full aspect-[4/3] rounded-2xl' : 'w-20 h-16 rounded-xl'
            }`}
          >
            <Image
              src={toMediaUrl(url)}
              alt={`${alt} ${i + 1}`}
              fill
              sizes={variant === 'cover' ? '(max-width: 640px) 100vw, 360px' : '80px'}
              className={variant === 'cover' ? 'object-contain' : 'object-cover'}
            />
          </button>
        ))}
      </div>

      {/* Rendered on the body so card animations (transforms) cannot trap the overlay */}
      {open !== null &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            onClick={() => setOpen(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={toMediaUrl(images[open])}
              alt={`${alt} ${open + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-[85vh] object-contain rounded-xl bg-white"
            />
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
                <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-white">{open + 1} / {count}</span>
              </>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
