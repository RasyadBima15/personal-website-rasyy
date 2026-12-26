'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Lightbox } from '@/components/public/lightbox';
import { toMediaUrl } from '@/lib/media';

// "large" has the shape of a certificate, so the whole page fits
const SHAPES = {
  cover: { box: 'w-full aspect-[4/3] rounded-2xl', image: 'object-contain', sizes: '(max-width: 640px) 100vw, 360px' },
  large: { box: 'w-full aspect-[7/5] rounded-2xl', image: 'object-contain', sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 330px' },
  strip: { box: 'w-20 h-16 rounded-xl', image: 'object-cover', sizes: '160px' },
};

// Images that open a full-screen viewer: "cover" and "large" fill the card, "strip" is a row of small ones.
// "large" shows one image at a time, so cards in a row stay equally tall.
export function ImageGallery({ images, alt, variant }: { images: string[]; alt: string; variant: keyof typeof SHAPES }) {
  const [open, setOpen] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);

  if (images.length === 0) return null;
  const shape = SHAPES[variant];
  const image = (url: string, i: number) => (
    <button
      key={url}
      type="button"
      onClick={() => setOpen(i)}
      aria-label={`View image ${i + 1} of ${alt}`}
      className={`relative block overflow-hidden border border-border bg-[#FAF9F6] hover:border-brand-dark transition cursor-zoom-in ${shape.box}`}
    >
      <Image src={toMediaUrl(url)} alt={`${alt} ${i + 1}`} fill sizes={shape.sizes} className={shape.image} />
    </button>
  );
  const step = (by: number) => setCurrent((current + by + images.length) % images.length);
  const arrowClass =
    'absolute top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/90 border border-border text-brand-dark shadow-sm hover:border-brand-dark transition';

  return (
    <>
      {variant === 'large' ? (
        <div className="pt-2">
          <div className="relative">
            {image(images[current], current)}
            {images.length > 1 && (
              <>
                <button type="button" aria-label={`Previous image of ${alt}`} onClick={() => step(-1)} className={`${arrowClass} left-2`}>
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button type="button" aria-label={`Next image of ${alt}`} onClick={() => step(1)} className={`${arrowClass} right-2`}>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-brand-dark/80 text-white text-[11px] font-mono pointer-events-none">
                  {current + 1} / {images.length}
                </span>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className={variant === 'strip' ? 'flex flex-wrap gap-2 pt-2' : undefined}>{images.map(image)}</div>
      )}

      <Lightbox images={images.map((url) => ({ url }))} alt={alt} index={open} onChange={setOpen} />
    </>
  );
}
