'use client';

import Image from 'next/image';
import { ArrowLeft, ArrowRight, Trash2 } from 'lucide-react';
import { FileUploader } from '@/components/admin/file-uploader';
import { toMediaUrl } from '@/lib/media';

const iconClass = 'p-1 rounded-md border border-border text-brand-muted hover:text-brand-dark disabled:opacity-30';

export function ImagesField({
  label,
  images,
  max,
  onChange,
}: {
  label: string;
  images: string[];
  max: number;
  onChange: (images: string[]) => void;
}) {
  const move = (index: number, step: -1 | 1) => {
    const next = [...images];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <span className="block text-brand-dark font-semibold">
        {label}
        {max > 1 && ` (${images.length}/${max})`}
      </span>

      {images.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {images.map((url, index) => (
            <div key={url} className="space-y-1">
              <div className="relative w-28 h-20 rounded-xl overflow-hidden border border-border bg-[#FAF9F6]">
                <Image src={toMediaUrl(url)} alt={`${label} ${index + 1}`} fill sizes="112px" className="object-contain" />
              </div>
              <div className="flex justify-center gap-1">
                {max > 1 && (
                  <>
                    <button type="button" aria-label="Move left" disabled={index === 0} onClick={() => move(index, -1)} className={iconClass}>
                      <ArrowLeft className="w-3 h-3" />
                    </button>
                    <button type="button" aria-label="Move right" disabled={index === images.length - 1} onClick={() => move(index, 1)} className={iconClass}>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </>
                )}
                <button type="button" aria-label="Remove image" onClick={() => onChange(images.filter((_, i) => i !== index))} className={`${iconClass} hover:text-red-600`}>
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {images.length < max && <FileUploader onUploadSuccess={(url) => onChange([...images, url])} />}
    </div>
  );
}
