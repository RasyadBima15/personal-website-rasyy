import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import type { EntityType } from '../src/lib/entity-store';
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from '../src/lib/media';
import { maxFeatureImages, type StoryImage } from '../src/lib/project-story';

// SVG is left to the admin panel, because it can contain scripts and has no reliable size
const FORMATS: Record<string, string> = { png: 'image/png', jpeg: 'image/jpeg', webp: 'image/webp' };
const EXTENSIONS = /\.(png|jpe?g|webp)$/i;

const STORY_SLOTS = ['mainScreen', 'features', 'result', 'architecture'] as const;
export const IMAGE_SLOTS = ['cover', ...STORY_SLOTS, 'certificate', 'images'] as const;
export type ImageSlot = (typeof IMAGE_SLOTS)[number];

const LIST_LIMIT = 5;

export const slotsOf = (type: EntityType): ImageSlot[] => {
  if (type === 'projects') return ['cover', ...STORY_SLOTS];
  if (type === 'certifications') return ['certificate'];
  if (type === 'experiences' || type === 'awards' || type === 'organizations') return ['images'];
  return [];
};

/** Image files in the folder and its subfolders, as paths relative to it. */
export function listImageFiles(folder: string): string[] {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => EXTENSIONS.test(file))
    .map((file) => file.replaceAll('\\', '/'))
    .sort();
}

/** The full path of a file, refusing anything outside the folder, also through a link. */
export function resolveImageFile(folder: string, file: string): string {
  const fullPath = path.resolve(folder, file);
  if (!existsSync(fullPath) || !statSync(fullPath).isFile()) throw new Error(`"${file}" is not in ${folder}. Use list_images to see the files.`);
  const inside = path.relative(realpathSync(folder), realpathSync(fullPath));
  if (inside.startsWith('..') || path.isAbsolute(inside)) throw new Error(`Only files in ${folder} can be uploaded.`);
  return fullPath;
}

/** Reads and checks an image. Camera data, which can include a location, is removed. */
export async function readImage(fullPath: string) {
  let bytes: Buffer = readFileSync(fullPath);
  let meta = await sharp(bytes).metadata().catch(() => null);
  const mimeType = FORMATS[meta?.format ?? ''];
  if (!meta || !mimeType) throw new Error('This is not a PNG, JPG, or WEBP image.');
  if (meta.exif) {
    bytes = await sharp(bytes).autoOrient().toFormat(meta.format as 'png' | 'jpeg' | 'webp', { quality: 90 }).toBuffer();
    meta = await sharp(bytes).metadata();
  }
  if (bytes.length > MAX_UPLOAD_BYTES) {
    throw new Error(`This image is ${(bytes.length / 1024 / 1024).toFixed(1)} MB. The maximum is ${MAX_UPLOAD_MB} MB.`);
  }
  return { bytes, mimeType, width: meta.width as number, height: meta.height as number };
}

/** A small copy, so the assistant can look at the image before anything is uploaded. */
export async function makePreview(bytes: Buffer): Promise<string> {
  const small = await sharp(bytes).resize({ width: 1000, height: 1000, fit: 'inside', withoutEnlargement: true }).flatten({ background: '#fff' }).jpeg({ quality: 80 }).toBuffer();
  return small.toString('base64');
}

/**
 * Puts an image in its place in a copy of the entry. A place for one image replaces what is there.
 * A full list needs `replaceUrl`, so an image never disappears by accident.
 */
export function placeImage(type: EntityType, entry: any, slot: ImageSlot, image: StoryImage, replaceUrl?: string) {
  if (!slotsOf(type).includes(slot)) {
    throw new Error(`"${slot}" is not a place for images in ${type}. Places: ${slotsOf(type).join(', ') || 'none'}.`);
  }
  const next = structuredClone(entry);
  const isList = slot === 'features' || slot === 'images';
  if (replaceUrl && !isList) throw new Error(`replaceUrl is only for features and images. The ${slot} image is replaced by itself.`);

  if (slot === 'cover') next.architectureImageUrl = image.url;
  else if (slot === 'certificate') next.certificateImageUrl = image.url;
  else if (!isList) next.story[slot] = [image];
  else {
    const list: any[] = slot === 'features' ? next.story.features : (next.imageUrls ??= []);
    const item = slot === 'features' ? image : image.url;
    const limit = slot === 'features' ? maxFeatureImages(next.story) : LIST_LIMIT;
    if (replaceUrl) {
      const index = list.findIndex((existing) => (existing.url ?? existing) === replaceUrl);
      if (index < 0) throw new Error(`No image in ${slot} has the address ${replaceUrl}.`);
      list[index] = item;
    } else if (list.length >= limit) {
      throw new Error(`${slot} already has ${limit} images, the maximum. Ask the user which one to replace and pass its address as replaceUrl.`);
    } else list.push(item);
  }
  return next;
}
