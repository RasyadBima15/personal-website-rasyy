// These lists follow their dates on the public page and in the admin, so they have no manual order
export const DATE_SORTED_ENTITIES = ['experiences', 'certifications', 'awards', 'organizations'];

interface Dated {
  startDate?: string;
  endDate?: string | null;
  issueDate?: string;
  dateAwarded?: string;
  displayOrder: number;
}

// Something without an end date is still going on, so it counts as the newest
const lastDate = (item: Dated) => item.issueDate ?? item.dateAwarded ?? item.endDate ?? '9999-12-31';

export function sortNewestFirst<T extends Dated>(list: T[]): T[] {
  return [...list].sort(
    (a, b) =>
      lastDate(b).localeCompare(lastDate(a)) ||
      (b.startDate ?? '').localeCompare(a.startDate ?? '') ||
      a.displayOrder - b.displayOrder
  );
}
