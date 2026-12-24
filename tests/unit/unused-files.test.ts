import { describe, expect, it } from 'vitest';
import { findUnusedFiles, formatBytes } from '@/lib/unused-files';

const now = new Date('2026-12-24T12:00:00Z').getTime();
const file = (key: string, hoursOld: number) => ({ key, size: 10, modifiedAt: new Date(now - hoursOld * 3600_000) });

describe('findUnusedFiles', () => {
  it('only returns old uploads that no content mentions', () => {
    const content = JSON.stringify([
      { url: '/api/media/uploads/staging/a.png' },
      { url: 'https://pub-1.r2.dev/uploads/staging/legacy.png' },
      { markdown: '![x](/api/media/uploads/staging/inline.png)' },
    ]);
    const files = [
      file('uploads/staging/a.png', 48),
      file('uploads/staging/legacy.png', 48),
      file('uploads/staging/inline.png', 48),
      file('uploads/staging/recent.png', 23),
      file('backups/other.zip', 48),
      file('uploads/staging/orphan.png', 48),
    ];
    expect(findUnusedFiles(files, content, now).map((f) => f.key)).toEqual(['uploads/staging/orphan.png']);
  });

  it('formats sizes', () => {
    expect([0, 1500, 5 * 1024 ** 2, 2 * 1024 ** 3].map(formatBytes)).toEqual(['0 KB', '2 KB', '5.0 MB', '2.00 GB']);
  });
});
