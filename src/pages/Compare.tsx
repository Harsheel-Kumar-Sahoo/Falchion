import { useSearchParams } from 'react-router';
import { Comparison } from '../components/ui';
import { useBranchData } from '../lib/branchData';
import { branchIds, dimensions, programmes } from '../lib/catalog';
import { pairsFor } from '../lib/pairs';
import { useOfferedAt } from '../lib/useOfferedAt';

const level = (score?: number) => (score === undefined ? 'Not added yet' : score >= 4 ? 'A lot' : score >= 2 ? 'Some' : 'Little');
const join = (values?: (string | number)[]) => (values?.length ? [...new Set(values)].join(', ') : 'Not listed');

/** Shown as the Compare tab inside Explore. */
export default function Compare() {
  const { find, name, scores } = useBranchData();
  const [params, setParams] = useSearchParams();
  const pick = (key: 'a' | 'b', fallback: string) => {
    const id = params.get(key);
    return id && branchIds.includes(id) ? id : fallback;
  };
  const ids = [pick('a', 'cse'), pick('b', 'math-computing')];
  const { typesOf } = useOfferedAt();
  const own = (id: string) => programmes.filter((p) => p.branchId === id);

  const rows: [string, (id: string) => string][] = [
    ['Programmes', (id) => String(own(id).length)],
    ['Degrees', (id) => join(own(id).map((p) => p.degree))],
    ['Years', (id) => join(own(id).map((p) => p.durationYears))],
    ['Institute types', (id) => join(own(id).flatMap(typesOf))],
    ['Summary', (id) => find(id)?.summary || 'Not added yet'],
    ['Work involves', (id) => find(id)?.workTasks?.join('; ') || 'Not added yet'],
    ['Trade-offs', (id) => find(id)?.tolerates?.join('; ') || 'Not added yet'],
    ...(scores
      ? dimensions.map((d): [string, (id: string) => string] => [
          d.label,
          (id) => level(scores.find((s) => s.branchId === id)?.scores[d.dimensionId]?.score),
        ])
      : []),
  ];

  return (
    <div className="space-y-6">
      <h2>Compare two branches side by side</h2>
      <div className="grid grid-cols-2 gap-3">
        {(['a', 'b'] as const).map((key, i) => (
          <label key={key} className="block text-sm font-semibold">
            {i ? 'Second branch' : 'First branch'}
            <select
              value={ids[i]}
              className="font-normal"
              onChange={(e) => setParams({ view: 'compare', a: ids[0], b: ids[1], [key]: e.target.value })}
            >
              {branchIds.map((id) => (
                <option key={id} value={id}>
                  {name(id)}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      {pairsFor(ids).map((card) => (
        <Comparison key={card.title} card={card} />
      ))}

      <dl>
        {rows.filter(([, value]) => ids.some((id) => value(id) !== 'Not added yet')).map(([label, value]) => (
          <div key={label} className="rule grid grid-cols-2 gap-x-3 py-3 text-sm md:grid-cols-[12rem_1fr_1fr]">
            <dt className="font-semibold max-md:col-span-2">{label}</dt>
            {ids.map((id, i) => (
              <dd key={i} className="break-words">
                <span className="sr-only">{name(id)}: </span>
                {value(id)}
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </div>
  );
}
