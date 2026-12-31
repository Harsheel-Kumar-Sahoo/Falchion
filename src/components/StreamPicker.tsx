import { Check } from 'lucide-react';
import { STREAMS, type StreamId } from '../lib/streams';

/** Radio cards. Streams that are not ready are shown but cannot be picked. */
export default function StreamPicker({ value, onChange }: { value: StreamId | ''; onChange: (id: StreamId) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">Your stream</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        {STREAMS.map(({ id, name, exams, icon: Icon, colour, live }) => (
          <label
            key={id}
            className={`card relative block ${colour} text-ink has-focus-visible:outline-3 has-focus-visible:outline-gold ${live ? 'cursor-pointer' : 'cursor-not-allowed opacity-55'}`}
          >
            <input
              type="radio"
              name="stream"
              className="sr-only"
              value={id}
              checked={value === id}
              disabled={!live}
              onChange={() => onChange(id)}
            />
            <Icon size={28} aria-hidden />
            <strong className="mt-2 block font-serif text-2xl font-extrabold">{name}</strong>
            <span className="block text-sm font-semibold">{exams}</span>
            {!live && <span className="chip mt-2">Coming soon</span>}
            {value === id && <Check size={24} aria-hidden className="absolute right-4 top-4" />}
          </label>
        ))}
      </div>
    </fieldset>
  );
}