/** Every institute in the cutoff data, with what is published about it. */
import { Link } from 'react-router';
import { slug } from '../lib/slug';
import { useEffect, useState } from 'react';
import infoData from '../data/institute_info.json';
import type { Cutoffs } from '../lib/predict';
import { INSTITUTE_TYPES, LOCATIONS, typeOf, type InstituteInfo } from '../lib/ranking';

const files = import.meta.glob<Cutoffs>('../data/cutoffs.json', { import: 'default' });
const INFO = infoData as Record<string, InstituteInfo>;
const PAGE = 30;

interface Institute {
  name: string;
  courses: string[];
}

function group(data: Cutoffs): Institute[] {
  const courses = data.institutes.map(() => new Set<string>());
  for (const row of data.rows) courses[row[0]].add(data.programmes[row[1]]);
  const rank = (name: string) => INFO[name]?.ranking?.nirfRank ?? Infinity;
  return data.institutes
    .map((name, i) => ({ name, courses: [...courses[i]].sort() }))
    .sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name));
}

export default function InstitutionList() {
  const [list, setList] = useState<Institute[] | null>();
  const [text, setText] = useState('');
  const [type, setType] = useState('');
  const [state, setState] = useState('');
  const [limit, setLimit] = useState(PAGE);

  useEffect(() => {
    const load = files['../data/cutoffs.json'];
    if (load) load().then((data) => setList(group(data)), () => setList(null));
    else setList(null);
  }, []);

  if (list === undefined) return <p role="status">Loading…</p>;
  if (list === null) return <p className="card">Institute data has not been added yet.</p>;

  const search = text.trim().toLowerCase();
  const found = list.filter(
    (i) =>
      (!search || i.name.toLowerCase().includes(search)) &&
      (!type || typeOf(i.name) === type) &&
      (!state || LOCATIONS[i.name] === state),
  );
  const states = [...new Set(list.flatMap((i) => LOCATIONS[i.name] ?? []))].sort();

  const select = (label: string, value: string, onChange: (v: string) => void, options: readonly string[]) => (
    <label className="block text-sm font-semibold">
      {label}
      <select
        className="font-normal"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setLimit(PAGE);
        }}
      >
        <option value="">All</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        <label className="block text-sm font-semibold sm:col-span-2">
          Search institutions
          <input
            type="search"
            className="font-normal"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setLimit(PAGE);
            }}
          />
        </label>
        {select('Type', type, setType, INSTITUTE_TYPES)}
        {select('State', state, setState, states)}
      </div>
      <p role="status" className="text-sm text-muted">
        {found.length} of {list.length} institutions, best NIRF rank first
      </p>

      <ul className="space-y-4">
        {found.slice(0, limit).map(({ name, courses }) => {
          const info = INFO[name];
          const salary = info?.placement?.medianSalaryInr;
          return (
            <li key={name} className="card space-y-3">
              <p className="flex flex-wrap gap-2">
                <span className="chip bg-lilac">{typeOf(name)}</span>
                <span className="tag">{LOCATIONS[name] ?? 'State not available'}</span>
              </p>
              <h3 className="text-xl">
          <Link to={`/institutes/${slug(name)}`}>{name}</Link>
        </h3>
              <dl className="grid grid-cols-2 gap-2">
                <div className="stat">
                  <dt className="text-sm text-muted">NIRF rank</dt>
                  <dd className="font-serif text-xl font-extrabold">{info?.ranking ? `#${info.ranking.nirfRank}` : '—'}</dd>
                  <dd className="text-sm text-muted">{info?.ranking ? `Engineering ${info.ranking.year}` : 'Not in top 100'}</dd>
                </div>
                <div className="stat">
                  <dt className="text-sm text-muted">Median package</dt>
                  <dd className="font-serif text-xl font-extrabold">
                    {salary ? `₹${Number((salary / 100000).toFixed(2))} LPA` : '—'}
                  </dd>
                  <dd className="text-sm text-muted">{salary ? `NIRF ${info!.placement!.year}` : 'Not available'}</dd>
                </div>
              </dl>
              <details>
                <summary className="min-h-11 cursor-pointer content-center font-semibold">Courses ({courses.length})</summary>
                <ul className="list-disc pl-5 text-sm">
                  {courses.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
      {found.length === 0 && <p>No institutions match. Try removing a filter.</p>}
      {found.length > limit && (
        <button type="button" className="btn btn-secondary" onClick={() => setLimit(limit + PAGE)}>Show more</button>
      )}
      <p className="text-sm text-muted">Courses are those listed in the JoSAA 2026 round 1 and 2 data.</p>
    </div>
  );
}
