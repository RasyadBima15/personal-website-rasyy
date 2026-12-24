'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useConfirm } from '@/components/admin/confirm-dialog';
import { deleteUnusedFilesAction } from '@/actions/storage';

export function CleanupButton({ count, size }: { count: number; size: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const { confirm, dialog } = useConfirm();
  const [message, setMessage] = useState('');

  const handleClick = async () => {
    const isConfirmed = await confirm({
      title: 'Delete unused files?',
      description: `${count} file(s) (${size}) will be permanently deleted from R2. This cannot be undone.`,
      confirmLabel: 'Delete files',
    });
    if (!isConfirmed) return;
    setIsDeleting(true);
    try {
      const { deleted, failed } = await deleteUnusedFilesAction();
      setMessage(`${deleted} deleted${failed ? `, ${failed} failed` : ''}.`);
      router.refresh();
    } catch (err) {
      console.error('Cleanup failed:', err);
      setMessage('Cleanup failed. Reload the page and try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="text-[11px] text-brand-muted">
      {count > 0 ? (
        <button
          type="button"
          onClick={handleClick}
          disabled={isDeleting}
          className="font-semibold text-red-600 hover:underline disabled:opacity-50"
        >
          {isDeleting ? 'Deleting...' : `Clean up ${count} unused (${size})`}
        </button>
      ) : (
        <span>No unused files</span>
      )}
      <span role="status"> {message}</span>
      {dialog}
    </div>
  );
}
