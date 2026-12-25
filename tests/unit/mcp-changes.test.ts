import { describe, expect, it } from 'vitest';
import { newEntityItem } from '@/lib/entity-form';
import { applyChanges, describeChanges, editableFields } from '../../mcp/changes';

const skills = [{ id: 'id-fastapi', name: 'FastAPI' }];
const image = { url: '/api/media/uploads/a.png', caption: 'Old', focus: { x: 40, y: 75 } };
const project = () => {
  const item = { ...newEntityItem(1), id: 'p1', title: 'Jetlytics', slug: 'jetlytics', tagline: 'Old tagline' };
  item.story.role = 'Engineer';
  item.story.features = [image];
  return item;
};

describe('MCP changes', () => {
  it('changes only the given fields', () => {
    const before = project();
    const after = applyChanges('projects', before, { tagline: 'New', 'story.team': '3 people', story: { year: '2026' }, skills: ['fastapi'] }, {}, skills);
    expect(after).toEqual({ ...before, tagline: 'New', skillIds: ['id-fastapi'], story: { ...before.story, team: '3 people', year: '2026' } });
    expect(before).toEqual(project());
    expect(describeChanges(before, after, skills).map((change) => change.field).sort()).toEqual(['skills', 'story.team', 'story.year', 'tagline']);
  });

  it('changes a caption and keeps the image and its focus', () => {
    const after = applyChanges('projects', project(), {}, { [image.url]: 'New' }, skills);
    expect(after.story.features).toEqual([{ ...image, caption: 'New' }]);
  });

  it('refuses images, unknown fields and unknown skills', () => {
    for (const changes of [{ architectureImageUrl: null }, { story: { features: [] } }, { id: 'x' }, { nope: 1 }, { skills: ['Cobol'] }]) {
      expect(() => applyChanges('projects', project(), changes, {}, skills)).toThrow();
    }
    expect(() => applyChanges('projects', project(), {}, { '/other.png': 'x' }, skills)).toThrow(/No image/);
    expect(editableFields('awards')).toEqual(['title', 'issuer', 'dateAwarded', 'description', 'displayOrder', 'isPublished']);
  });

  it('makes a slug for a new project only', () => {
    const { id, ...fresh } = { ...newEntityItem(1), id: undefined };
    expect(applyChanges('projects', fresh, { title: 'My New App' }, {}, skills).slug).toBe('my-new-app');
    expect(applyChanges('projects', project(), { title: 'Renamed' }, {}, skills).slug).toBe('jetlytics');
  });
});
