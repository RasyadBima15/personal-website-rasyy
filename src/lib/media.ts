// r2.dev is unreachable on some networks, so images are served through /api/media instead.
export const MEDIA_PREFIX = '/api/media/';

export const MAX_UPLOAD_MB = 5;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

const R2_DEV_URL = /^https?:\/\/[^/]+\.r2\.dev\//i;

export function toMediaUrl(url: string): string {
  return url.replace(R2_DEV_URL, MEDIA_PREFIX);
}
