// r2.dev is unreachable on some networks, so images are served through /api/media instead.
export const MEDIA_PREFIX = '/api/media/';

const R2_DEV_URL = /^https?:\/\/[^/]+\.r2\.dev\//i;

export function toMediaUrl(url: string): string {
  return url.replace(R2_DEV_URL, MEDIA_PREFIX);
}
