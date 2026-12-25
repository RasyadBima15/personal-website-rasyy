'use client';

import { toMediaUrl } from '@/lib/media';
import { cropPosition, DEFAULT_FOCUS, type StoryImage } from '@/lib/project-story';

/** Chooses the part of an image that stays visible when it is cropped to a thumbnail. */
export function FocusPicker({ image, onChange }: { image: StoryImage; onChange: (focus: StoryImage['focus']) => void }) {
  const focus = image.focus ?? DEFAULT_FOCUS;
  const url = toMediaUrl(image.url);
  const percent = (position: number, size: number) => Math.min(100, Math.max(0, Math.round((position / size) * 100)));

  return (
    <div className="p-4 rounded-2xl border border-border bg-[#FAF9F6] font-sans text-brand-muted space-y-3">
      <div className="grid sm:grid-cols-2 gap-4 items-start">
        <div className="space-y-1.5">
          <p>Click the part to keep visible</p>
          <div
            className="relative inline-block cursor-crosshair"
            onClick={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              onChange({ x: percent(e.clientX - box.left, box.width), y: percent(e.clientY - box.top, box.height) });
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="Full image" className="block max-w-full max-h-60 rounded-lg" />
            <span
              aria-hidden
              style={{ left: `${focus.x}%`, top: `${focus.y}%` }}
              className="absolute w-5 h-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-warm-orange/70 shadow-md pointer-events-none"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <p>Result on the page</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt="Cropped preview"
            style={{ objectPosition: cropPosition(image) }}
            className="block w-full max-w-60 aspect-[4/3] object-cover rounded-lg border border-border"
          />
        </div>
      </div>

      {/* The same setting for keyboard use and fine adjustment */}
      <div className="grid grid-cols-2 gap-4">
        {(['x', 'y'] as const).map((axis) => (
          <label key={axis} className="block">
            {axis === 'x' ? 'Left to right' : 'Top to bottom'}
            <input
              type="range"
              min={0}
              max={100}
              value={focus[axis]}
              onChange={(e) => onChange({ ...focus, [axis]: Number(e.target.value) })}
              className="block w-full accent-orange-600"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
