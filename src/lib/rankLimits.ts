/** Largest rank we accept. Generous upper bounds, above the number of candidates in each exam. */
export const MAX_RANK = { main: 2_000_000, advanced: 250_000 };

export const isValidRank = (exam: keyof typeof MAX_RANK, v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= MAX_RANK[exam];
