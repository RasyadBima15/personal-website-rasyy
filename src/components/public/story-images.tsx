'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Lightbox } from '@/components/public/lightbox';
import { toMediaUrl } from '@/lib/media';
import type { StoryImage } from '@/lib/project-story';

export const isPortrait = ({ width, height }: StoryImage) => Boolean(width && height && height > width);

/** Adds the size read from the loaded file to images that were saved without one. */
export function useImageSizes(given: StoryImage[]) {
  const [measured, setMeasured] = useState<Record<string, { width: number; height: number }>>({});
  const images: StoryImage[] = given.map((image) => ({ ...measured[image.url], ...image }));
  const measure = (image: StoryImage, { naturalWidth: width, naturalHeight: height }: HTMLImageElement) => {
    if (!image.width && width && height) setMeasured((sizes) => ({ ...sizes, [image.url]: { width, height } }));
  };
  return [images, measure] as const;
}

/** Project images, never cropped. Landscape images fill the width, portrait ones sit side by side. */
export function StoryImages({ images: given, alt }: { images: StoryImage[]; alt: string }) {
  const [images, measure] = useImageSizes(given);
  const [open, setOpen] = useState<number | null>(null);
  if (images.length === 0) return null;

  const landscape = images.filter((image) => !isPortrait(image));
  const portrait = images.filter(isPortrait);
  const ordered = [...landscape, ...portrait];

  const figure = (image: StoryImage) => (
    <figure key={image.url} className="space-y-2.5 text-center">
      <button
        type="button"
        onClick={() => setOpen(ordered.indexOf(image))}
        aria-label={`Enlarge image: ${image.caption || alt}`}
        className={`${isPortrait(image) ? 'inline-block' : 'block w-full'} max-w-full overflow-hidden rounded-2xl border border-border bg-white shadow-sm hover:border-brand-dark transition cursor-zoom-in`}
      >
        <Image
          src={toMediaUrl(image.url)}
          alt={image.caption || alt}
          width={image.width ?? 0}
          height={image.height ?? 0}
          sizes={isPortrait(image) ? '(max-width: 640px) 50vw, 400px' : '(max-width: 900px) 100vw, 850px'}
          onLoad={(e) => measure(image, e.currentTarget)}
          className={isPortrait(image) ? 'w-auto h-auto max-w-full max-h-[70vh]' : 'w-full h-auto'}
        />
      </button>
      {image.caption && <figcaption className="text-xs text-brand-muted">{image.caption}</figcaption>}
    </figure>
  );

  return (
    <div className="space-y-8">
      {landscape.map(figure)}
      {portrait.length > 0 && (
        <div className={portrait.length > 1 ? `grid grid-cols-2 gap-4 items-start ${portrait.length > 2 ? 'sm:grid-cols-3' : ''}` : ''}>
          {portrait.map(figure)}
        </div>
      )}
      <Lightbox images={ordered} alt={alt} index={open} onChange={setOpen} />
    </div>
  );
}
