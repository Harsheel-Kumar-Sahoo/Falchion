/** "Closing rank by year" for one choice: pick a year, then a JoSAA or CSAB round. */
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
  const [picked, setPicked] = useState(''); // for example "JoSAA 2"
  const saved = (
    <p className="text-sm text-muted">
      Closing rank when you added it: {choice.median.toLocaleString('en-IN')} ({choice.seat}, {choice.quota} quota)
    </p>
  );
  if (!data) return saved;

  const { years, yours } = history(data, choice, profile, states);
  // The line shown up front is the latest round of the counselling this choice was added from
  const own = years.flatMap((y) => y.rounds.filter((r) => r.counselling === choice.counselling).map((r) => ({ ...r, year: y.year })));
  const latest = own[own.length - 1];
  // The saved seat type if it is still listed, otherwise the first one
  const main = latest?.seats.find((s) => s.seat === choice.seat && s.quota === choice.quota) ?? latest?.seats[0];
  if (!latest || !main) return saved;
  const chosen = years.find((y) => y.year === year);
  const round = chosen?.rounds.find((r) => `${r.counselling} ${r.round}` === picked);
  const pill =
    'min-h-11 cursor-pointer rounded-full border-2 border-navy px-4 font-semibold aria-pressed:bg-lime aria-pressed:text-ink';

  return (
    <div className="text-sm">
      <p className="text-muted">
        {latest.counselling} {latest.year} Round {latest.round} closing rank:{' '}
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
                  className={pill}
                  onClick={() => {
                    setYear(year === y.year ? null : y.year);
                    setPicked('');
                  }}
                >
                  {y.year}
                </button>
              ))}
            </div>
            {!chosen && <p className="text-muted">Choose a year.</p>}
            {chosen &&
              (['JoSAA', 'CSAB'] as const).map((counselling) => {
                const rounds = chosen.rounds.filter((r) => r.counselling === counselling);
                return (
                  <div key={counselling} className="flex flex-wrap items-center gap-2" role="group" aria-label={`${counselling} rounds`}>
                    {rounds.map((r) => {
                      const key = `${counselling} ${r.round}`;
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={picked === key}
                          className={pill}
                          onClick={() => setPicked(picked === key ? '' : key)}
                        >
                          {counselling} Round {r.round}
                        </button>
                      );
                    })}
                    {!rounds.length && (
                      <p className="text-muted">
                        {counselling} {chosen.year}: no closing ranks available for this choice.
                      </p>
                    )}
                  </div>
                );
              })}
            {chosen && !round && <p className="text-muted">Choose a round to see its closing ranks.</p>}
            {round && (
              <div className="stat" role="status">
                <p className="font-semibold">
                  {round.counselling} {chosen!.year} Round {round.round}
                </p>
                <ul>
                  {round.seats.map((s) => (
                    <li key={seatName(s)} className="flex justify-between gap-3">
                      <span>{seatName(s)}</span>
                      <strong>{s.closing.toLocaleString('en-IN')}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {!yours && <p className="text-muted">Add your ranks and Class 12 state in your profile to see every seat you can take.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
