/** Programme search: short forms ("CSE"), institute names ("IIT Bombay") and small typos. */
import { ACRONYMS } from './instituteSearch';
import { editDistance, words } from './text';

const SHORT: Record<string, string> = {
  cse: 'computer science', cs: 'computer science', ece: 'electronics communication', ee: 'electrical',
  eee: 'electrical electronics', mech: 'mechanical', me: 'mechanical', ce: 'civil', chem: 'chemical',
  ai: 'artificial intelligence', ml: 'machine learning', ds: 'data science', it: 'information technology',
  meta: 'metallurgical', aero: 'aerospace', biotech: 'biotechnology',
};

export const expand = (query: string) => words(query).flatMap((w) => words(SHORT[w] ?? w));

/** Exact start of a word; with typos on, one or two wrong letters are allowed in longer words. */
export function hasWord(text: string[], word: string, typos: boolean) {
  if (word.length <= 2) return text.includes(word);
  if (text.some((t) => t.startsWith(word))) return true;
  if (!typos || word.length < 4) return false;
  const allowed = word.length >= 8 ? 2 : 1;
  return text.some((t) => editDistance(t, word) <= allowed);
}

export interface Searchable {
  text: string;         // programme and branch name
  institutes: string[]; // where it is offered
}

export function searchProgrammes<T extends Searchable>(items: T[], query: string): T[] {
  const typed = words(query);
  if (!typed.length) return items;
  const wanted = expand(query);
  const shortForms = new Set(Object.values(ACRONYMS).flatMap(words));

  const run = (typos: boolean) => {
    const byName = items.filter((item) => wanted.every((w) => hasWord(words(item.text), w, typos)));
    if (byName.length) return byName;
    // Otherwise some words name an institute, and the rest name the programme
    return items.filter((item) => {
      const text = words(item.text);
      return item.institutes.some((name) => {
        const short = words(ACRONYMS[name] ?? '');
        const full = [...words(name), ...short];
        let named = false;
        const all = typed.every((w) => {
          if (shortForms.has(w) ? short.includes(w) : hasWord(full, w, typos)) return (named = true);
          return expand(w).every((x) => hasWord(text, x, typos));
        });
        return all && named;
      });
    });
  };
  const exact = run(false);
  return exact.length ? exact : run(true);
}
