'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Lightbox } from '@/components/public/lightbox';
import { isPortrait, useImageSizes } from '@/components/public/story-images';
import { toMediaUrl } from '@/lib/media';
import type { StoryImage } from '@/lib/project-story';

/**
 * App screens in one row, like an app store page. Every image is shown whole.
 * Phones scroll the row by touch. Wider screens also get arrows when the images do not fit.
 */
export function ScreenshotRow({ images: given, alt }: { images: StoryImage[]; alt: string }) {
  const [images, measure] = useImageSizes(given);
  const [open, setOpen] = useState<number | null>(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });
  const row = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  const update = () => {
    const el = row.current;
    if (!el) return;
    // One pixel of tolerance, because zoomed browsers report fractions
    setCanScroll({ left: el.scrollLeft > 1, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1 });
  };

  useEffect(() => {
    const observer = new ResizeObserver(update);
    if (row.current) observer.observe(row.current);
    if (content.current) observer.observe(content.current);
    return () => observer.disconnect();
  }, []);

  const arrow = (side: 'left' | 'right') => {
    const Icon = side === 'left' ? ChevronLeft : ChevronRight;
    return (
      <button
        type="button"
        aria-label={side === 'left' ? 'Previous screenshots' : 'More screenshots'}
        disabled={!canScroll[side]}
        onClick={() => row.current?.scrollBy({ left: (side === 'left' ? -0.8 : 0.8) * row.current.clientWidth, behavior: 'smooth' })}
        className="p-2.5 rounded-full border border-border bg-white text-brand-dark shadow-sm hover:border-brand-dark transition disabled:opacity-30 disabled:hover:border-border"
      >
        <Icon className="w-4 h-4" />
      </button>
    );
  };

  return (
    <section id="screenshots" className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-brand-dark">Screenshots</h2>
        {(canScroll.left || canScroll.right) && (
          <div className="hidden sm:flex gap-2">
            {arrow('left')}
            {arrow('right')}
          </div>
        )}
      </div>

      {/* On phones the row runs to the screen edges, so a cut-off image shows there is more. The scrollbar keeps the page margin. */}
      <div ref={row} onScroll={update} className="-mx-6 px-6 scroll-px-6 sm:mx-0 sm:px-0 sm:scroll-px-0 overflow-x-auto snap-x pb-6 [&::-webkit-scrollbar-track]:mx-6 sm:[&::-webkit-scrollbar-track]:mx-0">
        <div ref={content} className="flex w-max gap-4 items-start">
          {images.map((image, index) => (
            <figure key={image.url} className="w-min snap-start space-y-2.5 text-center">
              <button
                type="button"
                onClick={() => setOpen(index)}
                aria-label={`Enlarge image: ${image.caption || alt}`}
                className="block overflow-hidden rounded-2xl border border-border bg-white shadow-sm hover:border-brand-dark transition cursor-zoom-in"
              >
                <Image
                  src={toMediaUrl(image.url)}
                  alt={image.caption || alt}
                  width={image.width ?? 0}
                  height={image.height ?? 0}
                  sizes={isPortrait(image) ? '260px' : '(max-width: 640px) 80vw, 850px'}
                  onLoad={(e) => measure(image, e.currentTarget)}
                  className={
                    isPortrait(image)
                      ? 'h-[26rem] sm:h-[30rem] w-auto max-w-none'
                      : 'w-auto h-auto max-w-[80vw] max-h-[26rem] sm:max-h-[30rem]'
                  }
                />
              </button>
              {image.caption && <figcaption className="text-xs text-brand-muted">{image.caption}</figcaption>}
            </figure>
          ))}
        </div>
      </div>

      <Lightbox images={images} alt={alt} index={open} onChange={setOpen} />
    </section>
  );
}
