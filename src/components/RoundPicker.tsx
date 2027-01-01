/** Choose a year, then a JoSAA or CSAB round. null means the latest ranks. */
import { useState } from 'react';
import type { Row } from '../lib/predict';

export interface Round {
  counselling: Row[5];
  year: number;
  round: number;
}

const pill =
  'min-h-11 cursor-pointer rounded-full border-2 border-navy px-4 font-semibold aria-pressed:bg-lime aria-pressed:text-ink';

export default function RoundPicker({ rows, value, onChange }: { rows: Row[]; value: Round | null; onChange: (r: Round | null) => void }) {
  const [year, setYear] = useState<number | null>(value?.year ?? null);
  const years = [...new Set(rows.map((r) => r[6]))].sort((a, b) => b - a);
  const roundsOf = (counselling: Row[5]) =>
    [...new Set(rows.filter((r) => r[5] === counselling && r[6] === year).map((r) => r[7]))].sort((a, b) => a - b);

  return (
    <div className="card space-y-3">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Year">
        <span className="font-semibold">Year</span>
        {years.map((y) => (
          <button key={y} type="button" aria-pressed={year === y} className={pill} onClick={() => setYear(y)}>
            {y}
          </button>
        ))}
      </div>
      {year === null ? (
        <p className="text-sm text-muted">Choose a year to see its rounds.</p>
      ) : (
        (['JoSAA', 'CSAB'] as const).map((counselling) => {
          const rounds = roundsOf(counselling);
          return (
            <div key={counselling} className="flex flex-wrap items-center gap-2" role="group" aria-label={`${counselling} rounds`}>
              {rounds.map((round) => {
                const on = value?.counselling === counselling && value.year === year && value.round === round;
                return (
                  <button
                    key={round}
                    type="button"
                    aria-pressed={on}
                    className={pill}
                    onClick={() => onChange(on ? null : { counselling, year, round })}
                  >
                    {counselling} Round {round}
                  </button>
                );
              })}
              {!rounds.length && <p className="text-sm text-muted">{counselling} {year}: data not added yet.</p>}
            </div>
          );
        })
      )}
      {value && (
        <button type="button" className="btn btn-secondary" onClick={() => onChange(null)}>
          Back to latest ranks
        </button>
      )}
    </div>
  );
}
