'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Lightbox } from '@/components/public/lightbox';
import { toMediaUrl } from '@/lib/media';

// "large" has the shape of a certificate, so the whole page fits
const SHAPES = {
  cover: { box: 'w-full aspect-[4/3] rounded-2xl', image: 'object-contain', sizes: '(max-width: 640px) 100vw, 360px' },
  large: { box: 'w-full aspect-[7/5] rounded-2xl', image: 'object-contain', sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 330px' },
  strip: { box: 'w-20 h-16 rounded-xl', image: 'object-cover', sizes: '80px' },
};

// Images that open a full-screen viewer: "cover" and "large" fill the card (large pairs up when there are several), "strip" is a row of small ones.
export function ImageGallery({ images, alt, variant }: { images: string[]; alt: string; variant: keyof typeof SHAPES }) {
  const [open, setOpen] = useState<number | null>(null);

  if (images.length === 0) return null;
  const shape = SHAPES[variant];
  const layout = {
    cover: undefined,
    large: `grid gap-2 pt-2 ${images.length > 1 ? 'grid-cols-2' : ''}`,
    strip: 'flex flex-wrap gap-2 pt-2',
  }[variant];

  return (
    <>
      <div className={layout}>
        {images.map((url, i) => (
          <button
            key={url}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`View image ${i + 1} of ${alt}`}
            className={`relative block overflow-hidden border border-border bg-[#FAF9F6] hover:border-brand-dark transition cursor-zoom-in ${shape.box}`}
          >
            <Image
              src={toMediaUrl(url)}
              alt={`${alt} ${i + 1}`}
              fill
              sizes={shape.sizes}
              className={shape.image}
            />
          </button>
        ))}
      </div>

      <Lightbox images={images.map((url) => ({ url }))} alt={alt} index={open} onChange={setOpen} />
    </>
  );
}
