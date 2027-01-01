import { describe, expect, it } from 'vitest';
import cutoffs from '../data/cutoffs.json';
import { ACRONYMS, matchesInstitute } from './instituteSearch';

const all: string[] = cutoffs.institutes;
const find = (query: string) => all.filter((name) => matchesInstitute(name, query));

describe('institution search', () => {
  it('has a short form for every institute in the data', () => {
    expect(all.filter((name) => !ACRONYMS[name])).toEqual([]);
    expect(Object.keys(ACRONYMS).filter((name) => !all.includes(name))).toEqual([]);
  });

  it('lists a whole family and nothing else', () => {
    expect(find('iit')).toHaveLength(23);
    expect(find('IIT').every((n) => n.startsWith('Indian Institute of Technology'))).toBe(true);
    expect(find('I.I.T.')).toEqual(find('iit'));
    expect(find('nit')).toHaveLength(31);
    expect(find('iiit').every((n) => /information technology|\(IIIT\)/i.test(n))).toBe(true);
    expect(find('spa')).toHaveLength(3);
  });

  it('narrows by short form and place', () => {
    expect(find('iit bombay')).toEqual(['Indian Institute of Technology Bombay']);
    expect(find('iitd')).toEqual(['Indian Institute of Technology Delhi']);
    expect(find('nit trichy')).toEqual(['National Institute of Technology, Tiruchirappalli']);
    expect(find('iit bhu')).toEqual(['Indian Institute of Technology (BHU) Varanasi']);
  });

  it('still searches full names', () => {
    expect(find('jadavpur')).toEqual([]);
    expect(find('tezpur')).toHaveLength(1);
    expect(find('')).toHaveLength(all.length);
  });
});
