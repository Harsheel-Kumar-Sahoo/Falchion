/** Where each programme is offered, and the institute types, read from the cutoff data. */
import { useMemo } from 'react';
import type { Programme } from '../data/schemas';
import { INSTITUTE_TYPES, typeOf } from './ranking';
import { useCutoffs } from './useCutoffs';

const tidy = (name: string) => name.replace(/\s+/g, ' ').trim();

export function useOfferedAt() {
  const data = useCutoffs();
  const map = useMemo(() => {
    const found = new Map<string, Set<string>>();
    for (const row of data?.rows ?? []) {
      const key = tidy(data!.programmes[row[1]]);
      found.set(key, (found.get(key) ?? new Set()).add(data!.institutes[row[0]]));
    }
    return found;
  }, [data]);
  const institutesOf = (p: Programme) => [...(map.get(tidy(p.officialName)) ?? [])];
  /** The listed types, or else those of the institutes that have cutoffs for it. */
  const typesOf = (p: Programme): string[] => {
    if (p.instituteTypes.length) return p.instituteTypes;
    const types = new Set(institutesOf(p).map(typeOf));
    return INSTITUTE_TYPES.filter((t) => types.has(t));
  };
  return { institutesOf, typesOf };
}
