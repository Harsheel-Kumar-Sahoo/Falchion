import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import InstitutionList from '../components/InstitutionList';
import { SaveButton } from '../components/ui';
import { useBranchData } from '../lib/branchData';
import Compare from './Compare';
import { branchIds, NAME_FLAGS, programmes } from '../lib/catalog';
import { searchProgrammes } from '../lib/programmeSearch';
import { useCutoffs } from '../lib/useCutoffs';

const unique = (values: string[]) => [...new Set(values)].sort();
const DEGREES = unique(programmes.map((p) => p.degree));
const TYPES = unique(programmes.flatMap((p) => p.instituteTypes));
const NONE = 'Not listed';

export default function Explore() {
  const { name } = useBranchData();
  const [params, setParams] = useSearchParams();
  const view = (['branches', 'institutions', 'compare'] as const).find((v) => v === params.get('view')) ?? 'programmes';
  const [filters, setFilters] = useState({ text: '', degree: '', years: '', branch: params.get('branch') ?? '', type: '' });
  const set = (key: keyof typeof filters) => (e: { target: { value: string } }) =>
    setFilters({ ...filters, [key]: e.target.value });

  const data = useCutoffs();
  const offeredAt = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const row of data?.rows ?? []) {
      const key = data!.programmes[row[1]].replace(/\s+/g, ' ');
      map.set(key, (map.get(key) ?? new Set()).add(data!.institutes[row[0]]));
    }
    return map;
  }, [data]);
  const searched = searchProgrammes(
    programmes.map((p) => ({ p, text: `${p.officialName} ${name(p.branchId)}`, institutes: [...(offeredAt.get(p.officialName) ?? [])] })),
    filters.text,
  ).map((x) => x.p);
  const found = searched.filter(
    (p) =>
      (!filters.degree || p.degree === filters.degree) &&
      (!filters.years || p.durationYears === Number(filters.years)) &&
      (!filters.branch || p.branchId === filters.branch) &&
      (!filters.type || (filters.type === NONE ? p.instituteTypes.length === 0 : p.instituteTypes.includes(filters.type))),
  );

  const select = (label: string, key: keyof typeof filters, options: [string, string][]) => (
    <label className="block text-sm font-semibold">
      {label}
      <select value={filters[key]} onChange={set(key)} className="font-normal">
        <option value="">All</option>
        {options.map(([value, shown]) => (
          <option key={value} value={value}>
            {shown}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <section className="space-y-6">
      <h1>Explore</h1>
      <div className="flex flex-wrap gap-3">
        {(['programmes', 'branches', 'institutions', 'compare'] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            className={`btn capitalize ${view === v ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setParams({ view: v })}
          >
            {v}
          </button>
        ))}
      </div>

      {view === 'compare' ? (
        <Compare />
      ) : view === 'institutions' ? (
        <InstitutionList />
      ) : view === 'branches' ? (
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {branchIds.map((id) => (
            <li key={id} className="rule flex items-center justify-between gap-3 py-3">
              <Link to={`/branches/${id}`}>{name(id)}</Link>
              <SaveButton list="branches" id={id} label={name(id)} />
            </li>
          ))}
        </ul>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <label className="block text-sm font-semibold sm:col-span-3 lg:col-span-5">
              Search programmes
              <input type="search" value={filters.text} onChange={set('text')} className="font-normal" />
            </label>
            {select('Degree', 'degree', DEGREES.map((d) => [d, d]))}
            {select('Duration', 'years', [['4', '4 years'], ['5', '5 years']])}
            <div className="sm:col-span-1 lg:col-span-2">{select('Branch', 'branch', branchIds.map((b) => [b, name(b)]))}</div>
            {select('Institute type', 'type', [...TYPES, NONE].map((t) => [t, t]))}
          </div>
          <p role="status" className="text-sm text-muted">
            {found.length} of {programmes.length} programmes
          </p>
          <table className="w-full text-left text-sm max-md:block">
            <thead className="max-md:sr-only">
              <tr className="border-b border-navy/40">
                {['Programme', 'Degree', 'Years', 'Branch', 'Institute types', 'Save'].map((h) => (
                  <th key={h} className="py-2 pr-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="max-md:block">
              {found.map((p) => (
                <tr key={p.programmeId} className="border-b border-navy/15 align-top max-md:flex max-md:flex-wrap max-md:gap-x-4 max-md:py-3">
                  <td className="py-3 pr-3 max-md:w-full max-md:py-0">
                    {p.officialName}
                    <span className="flex flex-wrap gap-2">
                      {!p.includeInPredictions && <span className="tag">Not part of rank predictions</span>}
                      {NAME_FLAGS[p.programmeId] && <span className="tag">{NAME_FLAGS[p.programmeId]}</span>}
                    </span>
                  </td>
                  <td className="py-3 pr-3 max-md:py-1">{p.degree}</td>
                  <td className="py-3 pr-3 max-md:py-1">
                    {p.durationYears}
                    <span className="md:hidden"> years</span>
                  </td>
                  <td className="py-3 pr-3 max-md:w-full max-md:py-1">
                    <Link to={`/branches/${p.branchId}`}>{name(p.branchId)}</Link>
                  </td>
                  <td className="py-3 pr-3 max-md:grow max-md:py-1">
                    <span className="md:hidden">Institutes: </span>
                    {p.instituteTypes.join(', ') || NONE}
                  </td>
                  <td className="py-2 max-md:py-0">
                    <SaveButton list="programmes" id={p.programmeId} label={p.officialName} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {found.length === 0 && <p>No programmes match. Try removing a filter.</p>}
        </>
      )}
    </section>
  );
}