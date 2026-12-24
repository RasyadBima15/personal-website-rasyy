import { describe, expect, it } from 'vitest';
import { entityProblems, newEntityItem, slugify } from '@/lib/entity-form';

const make = (values: object) => ({ ...newEntityItem(1), ...values });

describe('new entity forms', () => {
  it.each([
    ['organizations', { organization: 'GDSC', role: 'Lead' }],
    ['education', { institution: 'Unhas', degree: 'S1', fieldOfStudy: 'Information Systems' }],
    ['experiences', { company: 'Acme', role: 'Engineer', description: 'Built many things', isCurrent: true }],
    ['projects', { title: 'Jetlytics', slug: slugify('Jetlytics'), tagline: 'Media intelligence' }],
    ['certifications', { name: 'RAG', issuer: 'DataCamp', issueDate: '2026-08-29' }],
    ['awards', { title: 'Winner', issuer: 'Unhas', dateAwarded: '2026-01-01' }],
    ['languages', { language: 'Japanese' }],
    ['skills', { name: 'FastAPI', slug: 'fastapi' }],
  ])('accepts a new %s entry', (entity, values) => {
    expect(entityProblems(entity, make(values))).toEqual([]);
  });

  it('names the field that is wrong', () => {
    const problems = entityProblems('education', make({ institution: 'Unhas', degree: 'S1' }));
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/^Field of study: /);
  });

  it('asks for an end date on a past job', () => {
    const job = { company: 'Acme', role: 'Engineer', description: 'Built many things' };
    expect(entityProblems('experiences', make(job))[0]).toMatch(/currently work here/);
    expect(entityProblems('experiences', make({ ...job, startDate: '2026-02-01', endDate: '2026-01-01' }))[0]).toMatch(/after/);
  });

  it('rejects a slug used by another entry but not its own', () => {
    const skill = make({ id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301', name: 'FastAPI', slug: 'fastapi' });
    expect(entityProblems('skills', skill, [skill])).toEqual([]);
    expect(entityProblems('skills', skill, [{ id: 'other', slug: 'fastapi' }])[0]).toMatch(/already used/);
  });
});
