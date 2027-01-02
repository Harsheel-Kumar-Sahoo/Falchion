/** Narrows the college results. An empty value means "All". */
export const NO_FILTERS = { branch: '', state: '', type: '', band: '' };
export type Filters = typeof NO_FILTERS;

interface Props {
  value: Filters;
  options: Record<keyof Filters, [string, string][]>;
  onChange: (f: Filters) => void;
}

const LABELS: Record<keyof Filters, string> = { branch: 'Branch', state: 'State', type: 'Institute type', band: 'Seat chance' };

export default function OptionFilters({ value, options, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {(Object.keys(LABELS) as (keyof Filters)[]).map((key) => (
        <label key={key} className="block min-w-0 text-sm font-semibold">
          {LABELS[key]}
          <select className="font-normal" value={value[key]} onChange={(e) => onChange({ ...value, [key]: e.target.value })}>
            <option value="">All</option>
            {options[key].map(([v, shown]) => (
              <option key={v} value={v}>{shown}</option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}
