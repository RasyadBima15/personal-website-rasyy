import { ENTITY_SCHEMAS, slugify } from '../src/lib/entity-form';
import type { EntityType } from '../src/lib/entity-store';
import { readStory } from '../src/lib/project-story';

// Images are uploaded and framed in the admin panel, where they can be seen. Only captions change here.
const STORY_IMAGES = ['mainScreen', 'features', 'result', 'architecture'] as const;
const IMAGE_FIELDS = ['architectureImageUrl', 'certificateImageUrl', 'imageUrls', ...STORY_IMAGES];

export const hasSkills = (type: EntityType) => 'skillIds' in (ENTITY_SCHEMAS[type] as any).shape;

/** Field names that can be changed, with `skills` as names instead of ids. */
export function editableFields(type: EntityType): string[] {
  return Object.keys((ENTITY_SCHEMAS[type] as any).shape).flatMap((key) => {
    if (key === 'id' || IMAGE_FIELDS.includes(key)) return [];
    if (key === 'skillIds') return ['skills'];
    if (key === 'story') return Object.keys(readStory({})).filter((k) => !IMAGE_FIELDS.includes(k)).map((k) => `story.${k}`);
    return [key];
  });
}

/** Turns { story: { role } } into { 'story.role' }, so both notations work. */
function flatten(changes: Record<string, any>): Record<string, any> {
  const { story, ...rest } = changes;
  if (story === undefined) return rest;
  if (story === null || typeof story !== 'object' || Array.isArray(story)) throw new Error('story must be an object with story fields.');
  return { ...rest, ...Object.fromEntries(Object.entries(story).map(([key, value]) => [`story.${key}`, value])) };
}

/** Applies only the given fields to a copy of the entry. `skills` holds the known skill names and ids. */
export function applyChanges(
  type: EntityType,
  current: any,
  changes: Record<string, any>,
  captions: Record<string, string>,
  skills: { id: string; name: string }[]
) {
  const allowed = editableFields(type);
  const next = structuredClone(current);

  for (const [field, value] of Object.entries(flatten(changes))) {
    if (!allowed.includes(field)) {
      throw new Error(`"${field}" cannot be changed here. Fields for ${type}: ${allowed.join(', ')}.`);
    }
    if (field === 'skills') {
      if (!Array.isArray(value)) throw new Error('skills must be a list of skill names.');
      next.skillIds = value.map((name) => {
        const match = skills.find((skill) => skill.name.toLowerCase() === String(name).toLowerCase());
        if (!match) throw new Error(`Unknown skill "${name}". Existing skills: ${skills.map((skill) => skill.name).join(', ')}.`);
        return match.id;
      });
    } else if (field.startsWith('story.')) {
      next.story[field.slice(6)] = value;
    } else {
      next[field] = value;
    }
  }

  // A new entry gets its slug from the title unless one was given
  if (!current.id && 'slug' in (ENTITY_SCHEMAS[type] as any).shape && !next.slug) next.slug = slugify(next.title || next.name || '');

  for (const [url, caption] of Object.entries(captions)) {
    const image = next.story && STORY_IMAGES.flatMap((key) => next.story[key]).find((item: any) => item.url === url);
    if (!image) throw new Error(`No image with a caption has the address ${url}.`);
    image.caption = caption;
  }
  return next;
}

/** The fields that differ, as shown to the user before saving. */
export function describeChanges(before: any, after: any, skills: { id: string; name: string }[]) {
  const view = (item: any) => {
    const { story, skillIds, id, updatedAt, ...rest } = item;
    const names = (skillIds ?? []).map((skillId: string) => skills.find((skill) => skill.id === skillId)?.name ?? skillId).sort();
    return {
      ...rest,
      ...(skillIds && { skills: names }),
      ...(story && Object.fromEntries(Object.entries(story).map(([key, value]) => [`story.${key}`, value]))),
    } as Record<string, any>;
  };
  const from = view(before);
  const to = view(after);
  return Object.keys(to)
    .filter((key) => JSON.stringify(from[key] ?? null) !== JSON.stringify(to[key] ?? null))
    .map((field) => ({ field, before: from[field] ?? null, after: to[field] ?? null }));
}
