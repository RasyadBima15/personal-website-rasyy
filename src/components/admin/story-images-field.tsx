'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUp, Crop, Trash2 } from 'lucide-react';
import { FocusPicker } from '@/components/admin/focus-picker';
import { FileUploader } from '@/components/admin/file-uploader';
import { toMediaUrl } from '@/lib/media';
import type { StoryImage } from '@/lib/project-story';

const iconClass = 'p-1 rounded-md border border-border text-brand-muted hover:text-brand-dark disabled:opacity-30';

export function StoryImagesField({
  label,
  hint,
  images,
  max,
  isCropped = false,
  onChange,
}: {
  label: string;
  hint: string;
  images: StoryImage[];
  max: number;
  /** Adds a control for the part that stays visible in the thumbnail. */
  isCropped?: boolean;
  onChange: (images: StoryImage[]) => void;
}) {
  const [focusUrl, setFocusUrl] = useState<string | null>(null);

  const change = (index: number, changes: Partial<StoryImage>) =>
    onChange(images.map((image, i) => (i === index ? { ...image, ...changes } : image)));

  const move = (index: number, step: -1 | 1) => {
    const next = [...images];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <div>
        <span className="block text-brand-dark font-semibold">
          {label}
          {max > 1 && ` (${images.length}/${max})`}
        </span>
        <span className="block text-brand-muted font-sans">{hint}</span>
      </div>

      {images.map((image, index) => (
        <div key={image.url} className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="relative shrink-0 w-24 h-16 rounded-xl overflow-hidden border border-border bg-[#FAF9F6]">
              <Image src={toMediaUrl(image.url)} alt={`${label} ${index + 1}`} fill sizes="96px" className="object-contain" />
            </div>
            <input
              type="text"
              maxLength={160}
              aria-label={`${label} ${index + 1} caption`}
              placeholder="Caption: one plain sentence"
              value={image.caption}
              onChange={(e) => change(index, { caption: e.target.value })}
              className="flex-1 min-w-0 px-3 py-2 bg-[#FAF9F6] border border-border rounded-xl text-brand-dark focus:bg-white focus:border-brand-dark transition"
            />
            <div className="flex gap-1">
              {isCropped && (
                <button
                  type="button"
                  title="Choose the visible part"
                  aria-label={`Choose the visible part of ${label} ${index + 1}`}
                  aria-expanded={focusUrl === image.url}
                  onClick={() => setFocusUrl(focusUrl === image.url ? null : image.url)}
                  className={iconClass}
                >
                  <Crop className="w-3 h-3" />
                </button>
              )}
              {max > 1 && (
                <>
                  <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)} className={iconClass}>
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button type="button" aria-label="Move down" disabled={index === images.length - 1} onClick={() => move(index, 1)} className={iconClass}>
                    <ArrowDown className="w-3 h-3" />
                  </button>
                </>
              )}
              <button type="button" aria-label="Remove image" onClick={() => onChange(images.filter((_, i) => i !== index))} className={`${iconClass} hover:text-red-600`}>
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
          {isCropped && focusUrl === image.url && <FocusPicker image={image} onChange={(focus) => change(index, { focus })} />}
        </div>
      ))}

      {images.length < max && (
        <FileUploader onUploadSuccess={(url, size) => onChange([...images, { url, caption: '', ...size }])} />
      )}
    </div>
  );
}
