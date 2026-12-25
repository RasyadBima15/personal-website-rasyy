'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Lightbox } from '@/components/public/lightbox';
import { isPortrait, useImageSizes } from '@/components/public/story-images';
import { toMediaUrl } from '@/lib/media';
import { cropPosition, type StoryImage } from '@/lib/project-story';

const buttonClass =
  'overflow-hidden rounded-2xl border border-border bg-white shadow-sm hover:border-brand-dark transition cursor-zoom-in';

/**
 * Story text beside its images. On wide screens the images stay in view while the text scrolls.
 * On small screens the order is: first image, text, other images.
 *
 * The first image and the results are shown whole, because a cropped chart cannot be read.
 * The images between them are cropped thumbnails in pairs. One without a pair is shown whole too.
 */
export function StoryCollage({
  images: given,
  results,
  alt,
  children,
}: {
  images: StoryImage[];
  results: StoryImage[];
  alt: string;
  children: React.ReactNode;
}) {
  const [images, measure] = useImageSizes([...given, ...results]);
  const [open, setOpen] = useState<number | null>(null);
  const pairedCount = Math.floor(Math.max(0, given.length - 1) / 2) * 2;
  const paired = images.slice(1, 1 + pairedCount);
  const whole = images.slice(1 + pairedCount);

  const wholeFigure = (image: StoryImage, className = '') => (
    <figure key={image.url} className={`space-y-2.5 text-center ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(images.indexOf(image))}
        aria-label={`Enlarge image: ${image.caption || alt}`}
        className={`${buttonClass} max-w-full ${isPortrait(image) ? 'inline-block' : 'block w-full'}`}
      >
        <Image
          src={toMediaUrl(image.url)}
          alt={image.caption || alt}
          width={image.width ?? 0}
          height={image.height ?? 0}
          sizes="(max-width: 1024px) 100vw, 540px"
          priority={image === images[0]}
          onLoad={(e) => measure(image, e.currentTarget)}
          className={isPortrait(image) ? 'w-auto h-auto max-w-full max-h-[60vh]' : 'w-full h-auto'}
        />
      </button>
      {image.caption && <figcaption className="text-xs text-brand-muted">{image.caption}</figcaption>}
    </figure>
  );

  return (
    <div className="flex flex-col gap-10 lg:grid lg:grid-cols-2 lg:gap-14 lg:items-start">
      <div className="order-2 lg:order-1 min-w-0 space-y-10">{children}</div>

      {/* `contents` lets both image groups take their own place around the text on small screens */}
      <div className="contents lg:block lg:order-2 lg:sticky lg:top-28 lg:space-y-4">
        {wholeFigure(images[0], 'order-1')}

        {images.length > 1 && (
          <div className="order-3 space-y-4">
            {paired.length > 0 && (
              <div className="grid grid-cols-2 gap-4 items-start">
                {paired.map((image) => (
                  <figure key={image.url} className="space-y-2 text-center">
                    <button
                      type="button"
                      onClick={() => setOpen(images.indexOf(image))}
                      aria-label={`Enlarge image: ${image.caption || alt}`}
                      className={`${buttonClass} relative block w-full aspect-[4/3]`}
                    >
                      {/* The visible part is chosen in the admin. The full image opens on click. */}
                      <Image
                        src={toMediaUrl(image.url)}
                        alt={image.caption || alt}
                        fill
                        sizes="(max-width: 1024px) 50vw, 270px"
                        style={{ objectPosition: cropPosition(image) }}
                        className="object-cover"
                      />
                    </button>
                    {image.caption && <figcaption className="text-xs text-brand-muted">{image.caption}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
            {whole.map((image) => wholeFigure(image))}
          </div>
        )}
      </div>

      <Lightbox images={images} alt={alt} index={open} onChange={setOpen} />
    </div>
  );
}
