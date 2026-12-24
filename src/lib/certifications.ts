// Certificates with an image come first; within each group the admin order applies
export function sortCertifications<T extends { certificateImageUrl?: string | null; displayOrder: number }>(list: T[]): T[] {
  return [...list].sort(
    (a, b) =>
      Number(Boolean(b.certificateImageUrl)) - Number(Boolean(a.certificateImageUrl)) ||
      a.displayOrder - b.displayOrder
  );
}
