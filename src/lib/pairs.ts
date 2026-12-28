/** Reads similar_pairs.md, so that file stays the single source of the wording. */
import markdown from '../data/similar_pairs.md?raw';

// Which branches each numbered card in the file is about
const BRANCHES: string[][] = [
  ['cse', 'ai', 'ai-ml', 'ai-ds', 'data-science'],
  ['cse', 'math-computing'],
  ['ece', 'eee', 'ee', 'vlsi-microelectronics'],
  ['iot-cps', 'robotics-automation'],
  ['chemical', 'chemical-science-tech'],
  ['mechanical', 'production-industrial', 'computational-engg'],
  ['civil', 'arch-non-engg', 'planning-non-engg'],
  ['biotech-bioengg', 'biomedical'],
  ['mining', 'earth-sciences-non-engg'],
  ['engineering-physics', 'quantum-computing', 'pure-sciences-non-engg'],
  ['energy-sustainability', 'environmental-engg'],
];

export interface PairCard {
  title: string;
  why: string;
  difference: string;
  branchIds: string[];
}

const clean = (s: string) => s.replace(/\*\*|`/g, '').replace(/ \([a-z-]+\)/g, '').trim();
const line = (block: string, label: string) =>
  clean(block.match(new RegExp(`\\*${label}:\\*(.*)`))?.[1] ?? '');

export const PAIRS: PairCard[] = markdown
  .split(/^(?=\d+\. \*\*)/m)
  .slice(1)
  .map((block, i) => ({
    title: clean(block.split('\n')[0].replace(/^\d+\. /, '')),
    why: line(block, 'Why confused'),
    difference: line(block, 'Key separator'),
    branchIds: BRANCHES[i] ?? [],
  }));

/** Cards where at least two of the given branches appear. */
export const pairsFor = (ids: string[]) =>
  PAIRS.filter((p) => p.branchIds.filter((id) => ids.includes(id)).length >= 2);
