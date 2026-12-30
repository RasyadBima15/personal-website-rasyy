import { describe, expect, it } from 'vitest';
import { entityProblems, newEntityItem } from '@/lib/entity-form';
import { cropPosition, projectImageUrls, readStory, toPoints } from '@/lib/project-story';

const image = (name: string) => ({ url: `/api/media/uploads/${name}.png`, caption: '' });

describe('project story', () => {
  it('reads a project without a story as empty', () => {
    for (const value of [undefined, null, {}]) {
      expect(readStory(value)).toMatchObject({ role: '', impact: [], mainScreen: [], features: [], researchTitle: '' });
    }
  });

  it('lists the cover and every story image', () => {
    const story = { mainScreen: [image('main')], features: [image('a'), image('b')], result: [image('result')], architecture: [image('diagram')] };
    expect(projectImageUrls({ architectureImageUrl: '/api/media/uploads/cover.png', story })).toEqual(
      ['cover', 'main', 'a', 'b', 'result', 'diagram'].map((name) => image(name).url)
    );
    expect(projectImageUrls({ architectureImageUrl: null, story: {} })).toEqual([]);
  });

  it('names the story field that is wrong', () => {
    const project = { ...newEntityItem(1), title: 'Demo', slug: 'demo', tagline: 'A long enough tagline' };
    const story = { ...project.story, features: ['a', 'b', 'c', 'd'].map(image) };
    expect(entityProblems('projects', { ...project, story })[0]).toMatch(/^Features: /);
    expect(entityProblems('projects', { ...project, story: { ...story, isMobileApp: true } })).toEqual([]);
  });

  it('keeps the chosen crop and falls back to the top', () => {
    const story = readStory({ features: [{ ...image('a'), focus: { x: 40, y: 75 } }, image('b')] });
    expect(story.features.map(cropPosition)).toEqual(['40% 75%', '50% 0%']);
  });
});

describe('toPoints', () => {
  it('turns each line into a point and skips empty lines', () => {
    expect(toPoints('First\n\n  Second \r\nThird')).toEqual(['First', 'Second', 'Third']);
    expect(toPoints('')).toEqual([]);
  });
});
