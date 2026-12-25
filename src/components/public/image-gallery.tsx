'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Lightbox } from '@/components/public/lightbox';
import { toMediaUrl } from '@/lib/media';

// Thumbnails that open a full-screen viewer. "cover" shows one wide image, "strip" a row of small ones.
export function ImageGallery({ images, alt, variant }: { images: string[]; alt: string; variant: 'cover' | 'strip' }) {
  const [open, setOpen] = useState<number | null>(null);

  if (images.length === 0) return null;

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

      <Lightbox images={images.map((url) => ({ url }))} alt={alt} index={open} onChange={setOpen} />
    </>
  );
}
