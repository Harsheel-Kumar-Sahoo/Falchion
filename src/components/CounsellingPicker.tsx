/** Tick every counselling you plan to take part in. */
import { COUNSELLINGS } from '../data/counselling';
import type { StreamId } from '../lib/streams';

interface Props {
  stream: StreamId;
  value: string[];
  onChange: (ids: string[]) => void;
  keepOne?: boolean; // stops the last one being unticked
}

export default function CounsellingPicker({ stream, value, onChange, keepOne }: Props) {
  return (
    <fieldset>
      <legend className="sr-only">Your counsellings</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {COUNSELLINGS[stream].map((c) => {
          const on = value.includes(c.id);
          return (
            <label key={c.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-3 ${on ? 'border-navy bg-beige' : 'border-navy/20 bg-surface'}`}>
              <input
                type="checkbox"
                className="mt-1 size-5 shrink-0"
                checked={on}
                disabled={keepOne && on && value.length === 1}
                onChange={() => onChange(on ? value.filter((id) => id !== c.id) : [...value, c.id])}
              />
              <span>
                <strong className="block">{c.name}</strong>
                <span className="block text-sm text-muted">{c.where} · {c.through}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
