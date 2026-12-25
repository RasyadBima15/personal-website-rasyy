import { describe, expect, it } from 'vitest';
import { sortNewestFirst } from '@/lib/newest-first';

const names = (list: { name: string }[]) => list.map((item) => item.name);

describe('sortNewestFirst', () => {
  it('puts ongoing work first, then the latest end date, then the latest start date', () => {
    const list = [
      { name: 'old', startDate: '2024-01-01', endDate: '2024-08-01', displayOrder: 1 },
      { name: 'short', startDate: '2025-06-01', endDate: '2025-12-01', displayOrder: 2 },
      { name: 'current', startDate: '2023-01-01', endDate: null, displayOrder: 3 },
      { name: 'long', startDate: '2025-01-01', endDate: '2025-12-01', displayOrder: 4 },
    ];
    expect(names(sortNewestFirst(list))).toEqual(['current', 'short', 'long', 'old']);
  });

  it('sorts certificates and awards by their date and keeps the admin order for equal dates', () => {
    const certificates = [
      { name: 'b', issueDate: '2025-02-01', displayOrder: 2 },
      { name: 'a', issueDate: '2025-02-01', displayOrder: 1 },
      { name: 'new', issueDate: '2025-10-01', displayOrder: 9 },
    ];
    expect(names(sortNewestFirst(certificates))).toEqual(['new', 'a', 'b']);
    expect(names(sortNewestFirst([
      { name: 'old', dateAwarded: '2023-10-01', displayOrder: 1 },
      { name: 'new', dateAwarded: '2024-10-01', displayOrder: 2 },
    ]))).toEqual(['new', 'old']);
  });
});
