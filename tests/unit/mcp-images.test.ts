import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { beforeAll, describe, expect, it } from 'vitest';
import { newEntityItem } from '@/lib/entity-form';
import { listImageFiles, placeImage, readImage, resolveImageFile } from '../../mcp/images';

const root = mkdtempSync(path.join(tmpdir(), 'mcp-images-'));
const folder = path.join(root, 'images-to-upload');
const image = (name: string) => ({ url: `/api/media/${name}`, caption: name });

beforeAll(async () => {
  mkdirSync(path.join(folder, 'leafscan'), { recursive: true });
  const blank = sharp({ create: { width: 40, height: 20, channels: 3, background: '#0a0' } });
  await blank.clone().png().toFile(path.join(folder, 'leafscan', 'a.png'));
  // Orientation 6 is a phone photo on its side
  await blank.clone().jpeg().withMetadata({ orientation: 6 }).toFile(path.join(folder, 'photo.JPG'));
  writeFileSync(path.join(folder, 'fake.png'), 'not an image');
  writeFileSync(path.join(folder, 'notes.txt'), 'x');
  writeFileSync(path.join(root, 'secret.png'), 'x');
});

describe('MCP images', () => {
  it('lists images only and refuses files outside the folder', () => {
    expect(listImageFiles(folder)).toEqual(['fake.png', 'leafscan/a.png', 'photo.JPG']);
    expect(listImageFiles(path.join(root, 'missing'))).toEqual([]);
    expect(resolveImageFile(folder, 'leafscan/a.png')).toBe(path.join(folder, 'leafscan', 'a.png'));
    for (const file of ['../secret.png', path.join(root, 'secret.png'), 'nope.png', 'leafscan']) {
      expect(() => resolveImageFile(folder, file)).toThrow();
    }
  });

  it('measures images, turns photos upright and removes camera data', async () => {
    expect(await readImage(path.join(folder, 'leafscan', 'a.png'))).toMatchObject({ mimeType: 'image/png', width: 40, height: 20 });
    const photo = await readImage(path.join(folder, 'photo.JPG'));
    expect(photo).toMatchObject({ mimeType: 'image/jpeg', width: 20, height: 40 });
    expect((await sharp(photo.bytes).metadata()).exif).toBeUndefined();
    await expect(readImage(path.join(folder, 'fake.png'))).rejects.toThrow(/not a PNG/);
  });

  it('puts an image in its place without touching the original entry', () => {
    const project = newEntityItem(1);
    expect(placeImage('projects', project, 'cover', image('c')).architectureImageUrl).toBe('/api/media/c');
    expect(placeImage('projects', project, 'mainScreen', image('m')).story.mainScreen).toEqual([image('m')]);
    expect(project.story.mainScreen).toEqual([]);
    expect(placeImage('awards', { imageUrls: ['/api/media/1'] }, 'images', image('2')).imageUrls).toEqual(['/api/media/1', '/api/media/2']);
    expect(() => placeImage('awards', { imageUrls: [] }, 'cover', image('x'))).toThrow(/not a place/);
    expect(() => placeImage('skills', {}, 'images', image('x'))).toThrow(/not a place/);
  });

  it('replaces an image in a full list only when told which one', () => {
    const project = newEntityItem(1);
    project.story.features = [image('1'), image('2'), image('3')];
    expect(() => placeImage('projects', project, 'features', image('4'))).toThrow(/already has 3/);
    const mobile = { ...project, story: { ...project.story, isMobileApp: true } };
    expect(placeImage('projects', mobile, 'features', image('4')).story.features).toHaveLength(4);
    expect(() => placeImage('projects', project, 'features', image('4'), '/api/media/9')).toThrow(/No image/);
    expect(placeImage('projects', project, 'features', image('4'), '/api/media/2').story.features).toEqual([image('1'), image('4'), image('3')]);
  });
});
