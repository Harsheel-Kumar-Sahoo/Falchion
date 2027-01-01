import { useEffect, useState } from 'react';
import type { Cutoffs } from './predict';

const files = import.meta.glob<Cutoffs>('../data/cutoffs.json', { import: 'default' });

/** undefined while loading, null if the file has not been added. */
export function useCutoffs() {
  const [data, setData] = useState<Cutoffs | null>();
  useEffect(() => {
    const load = files['../data/cutoffs.json'];
    if (load) load().then(setData, () => setData(null));
    else setData(null);
  }, []);
  return data;
}
