export interface StoredFile {
  key: string;
  size: number;
  modifiedAt: Date;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Uploads whose key appears nowhere in the saved content. Files newer than a day are kept,
 * because they may belong to a form that is still open.
 */
export function findUnusedFiles(files: StoredFile[], savedContent: string, now = Date.now()): StoredFile[] {
  return files.filter(
    (file) =>
      file.key.startsWith('uploads/') &&
      now - file.modifiedAt.getTime() > DAY_MS &&
      !savedContent.includes(file.key)
  );
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}
