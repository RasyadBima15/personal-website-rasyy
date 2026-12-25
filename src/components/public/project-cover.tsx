'use client';

import { useState } from 'react';
import Image from 'next/image';
import { toMediaUrl } from '@/lib/media';

/** Cover of a project card. A portrait image is shown whole on the plain background instead of being cropped. */
export function ProjectCover({ url, alt }: { url: string; alt: string }) {
  const [isPortrait, setIsPortrait] = useState(false);
  return (
    <Image
      src={toMediaUrl(url)}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, 560px"
      onLoad={(e) => setIsPortrait(e.currentTarget.naturalHeight > e.currentTarget.naturalWidth)}
      className={`transition duration-500 ${isPortrait ? 'object-contain p-4' : 'object-cover group-hover:scale-105'}`}
    />
  );
}
