'use client';

import { useCallback, useRef, useState } from 'react';

interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
}

/**
 * Replaces the browser's confirm() box. Render `dialog` once in the component, then
 * `await confirm({...})`, which gives true only when the confirm button is pressed.
 */
export function useConfirm() {
  const ref = useRef<HTMLDialogElement>(null);
  const resolver = useRef<((confirmed: boolean) => void) | null>(null);
  const [options, setOptions] = useState<ConfirmOptions | null>(null);

  const confirm = useCallback((next: ConfirmOptions) => {
    setOptions(next);
    if (ref.current) {
      ref.current.returnValue = '';
      ref.current.showModal();
    }
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const dialog = (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-description"
      // Also runs for Esc, which leaves returnValue empty
      onClose={(e) => resolver.current?.(e.currentTarget.returnValue === 'confirm')}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close('')}
      className="!m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-border bg-white text-brand-dark font-sans shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      <div className="p-6 space-y-5">
        <div className="space-y-1.5">
          <h2 id="confirm-title" className="text-lg font-display font-extrabold">
            {options?.title}
          </h2>
          <p id="confirm-description" className="text-sm text-brand-muted leading-relaxed">
            {options?.description}
          </p>
        </div>
        <div className="flex justify-end gap-3 text-xs font-semibold">
          {/* First in the order, so it has focus and Enter never confirms by accident */}
          <button
            type="button"
            onClick={() => ref.current?.close('')}
            className="px-5 py-2.5 rounded-full bg-white border border-border hover:bg-surface-elevated transition"
          >
            {options?.cancelLabel ?? 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => ref.current?.close('confirm')}
            className="px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white transition"
          >
            {options?.confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );

  return { confirm, dialog };
}
