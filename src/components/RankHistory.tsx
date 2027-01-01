/** "Closing rank by year" for one choice: pick a year to see each JoSAA round. */
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { history, type SeatRank } from '../lib/history';
import type { Cutoffs, Profile } from '../lib/predict';
import type { Choice } from '../lib/preferences';

export const seatName = (s: Pick<SeatRank, 'seat' | 'quota' | 'gender'>) =>
  `${s.seat}, ${s.quota} quota, ${/female/i.test(s.gender) ? 'female-only' : 'gender-neutral'}`;

interface Props {
  data: Cutoffs | null | undefined;
  choice: Choice;
  profile: Profile;
  states: Record<string, string[]>;
}

export default function RankHistory({ data, choice, profile, states }: Props) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState<number | null>(null);
  const saved = (
    <p className="text-sm text-muted">
      Closing rank when you added it: {choice.median.toLocaleString('en-IN')} ({choice.seat}, {choice.quota} quota)
    </p>
  );
  if (!data) return saved;

  const { years, yours } = history(data, choice, profile, states);
  const latestYear = years[years.length - 1];
  const latest = latestYear?.rounds[latestYear.rounds.length - 1];
  // The saved seat type if it is still listed, otherwise the first one
  const main = latest?.seats.find((s) => s.seat === choice.seat && s.quota === choice.quota) ?? latest?.seats[0];
  if (!latest || !main) return saved;
  const chosen = years.find((y) => y.year === year);

  return (
    <div className="text-sm">
      <p className="text-muted">
        {choice.counselling} {latestYear.year} Round {latest.round} closing rank:{' '}
        <strong className="text-navy">{main.closing.toLocaleString('en-IN')}</strong> ({seatName(main)})
      </p>
      <div className="no-print">
        <button
          type="button"
          aria-expanded={open}
          className="mt-1 inline-flex min-h-11 cursor-pointer items-center gap-1 font-semibold text-gold-ink"
          onClick={() => setOpen(!open)}
        >
          Closing rank by year
          <ChevronDown size={16} aria-hidden className={open ? 'rotate-180' : ''} />
        </button>
        {open && (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Year">
              {years.map((y) => (
                <button
                  key={y.year}
                  type="button"
                  aria-pressed={year === y.year}
                  className="min-h-11 cursor-pointer rounded-full border-2 border-navy px-4 font-semibold aria-pressed:bg-lime aria-pressed:text-ink"
                  onClick={() => setYear(year === y.year ? null : y.year)}
                >
                  {y.year}
                </button>
              ))}
            </div>
            {!chosen && <p className="text-muted">Choose a year to see its rounds.</p>}
            {chosen?.rounds.map((r) => (
              <div key={r.round} className="stat">
                <p className="font-semibold">
                  {choice.counselling} Round {r.round}
                </p>
                <ul>
                  {r.seats.map((s) => (
                    <li key={seatName(s)} className="flex justify-between gap-3">
                      <span>{seatName(s)}</span>
                      <strong>{s.closing.toLocaleString('en-IN')}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {!yours && <p className="text-muted">Add your ranks and Class 12 state in your profile to see every seat you can take.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
