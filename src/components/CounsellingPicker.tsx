import { Check } from 'lucide-react';
import { COUNSELLINGS } from '../data/counselling';
import type { StreamId } from '../lib/streams';

/** Radio cards for the counsellings of one stream. */
export default function CounsellingPicker({ stream, value, onChange }: { stream: StreamId; value: string; onChange: (id: string) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">Your counselling</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {COUNSELLINGS[stream].map((c) => (
          <label key={c.id} className="card relative block cursor-pointer pr-10 has-checked:bg-lime has-checked:text-ink has-focus-visible:outline-3 has-focus-visible:outline-gold">
            <input type="radio" name="counselling" className="sr-only" value={c.id} checked={value === c.id} onChange={() => onChange(c.id)} />
            <strong className="block font-serif text-xl font-extrabold">{c.name}</strong>
            <span className="block text-sm">{c.where} · {c.through}</span>
            {value === c.id && <Check size={22} aria-hidden className="absolute right-3 top-3" />}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
