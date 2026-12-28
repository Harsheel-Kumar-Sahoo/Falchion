/** A rank is in a band if rank <= factor x median closing rank. */
export const BANDS = [
  { id: 'safe', factor: 0.85 },
  { id: 'moderate', factor: 1.05 },
  { id: 'ambitious', factor: 1.25 },
] as const;

export type BandId = (typeof BANDS)[number]['id'];

export const EXCLUDED_DEGREES = ['B.Arch', 'B.Planning'];