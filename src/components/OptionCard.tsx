/** One college and branch in the results list. */
import { Link } from 'react-router';
import { slug } from '../lib/slug';
import { Check, Plus } from 'lucide-react';
import type { BandId } from '../config/prediction';
import type { Option } from '../lib/predict';
import { LOCATIONS, typeOf, type InstituteInfo } from '../lib/ranking';

const CHANCE: Record<BandId, { label: string; filled: number; colour: string }> = {
  Safe: { label: 'Safe', filled: 3, colour: 'bg-lime' },
  Moderate: { label: 'Moderate', filled: 2, colour: 'bg-sky' },
  Ambitious: { label: 'Ambitious', filled: 1, colour: 'bg-coral' },
};

const number = (n: number) => n.toLocaleString('en-IN');

/** "Civil Engineering (4 Years, Bachelor of Technology)" into its parts. */
function splitProgramme(programme: string) {
  const parts = programme.match(/^(.*?)\s*\((\d+)\s*Years?,\s*(.*)\)\s*$/);
  return parts ? { title: parts[1], duration: `${parts[2]} years`, degree: parts[3] } : { title: programme, duration: '', degree: '' };
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="stat">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-serif text-xl font-extrabold leading-tight">{value}</dd>
      {note && <dd className="text-sm text-muted">{note}</dd>}
    </div>
  );
}

interface Props {
  option: Option;
  info?: InstituteInfo;
  match?: number;
  noMatch: string;
  branchName: string;
  inList: boolean;
  onToggle: () => void;
}

export default function OptionCard({ option: o, info, match, noMatch, branchName, inList, onToggle }: Props) {
  const { title, duration, degree } = splitProgramme(o.programme);
  const chance = CHANCE[o.band];
  const latest = o.years[o.years.length - 1];
  const margin = Math.round((Math.abs(o.median - o.rank) / o.median) * 100);
  const salary = info?.placement?.medianSalaryInr;

  return (
    <li className="card space-y-4">
      <div>
        <p className="flex flex-wrap gap-2">
          <span className="chip bg-lilac">{o.counselling}</span>
          <span className="tag">{typeOf(o.institute)}</span>
          <span className="tag">{LOCATIONS[o.institute] ?? 'State not available'}</span>
        </p>
        <h3 className="mt-2 text-xl">
          <Link to={`/institutes/${slug(o.institute)}`}>{o.institute}</Link>
        </h3>
        <p className="mt-1 font-semibold text-gold-ink">{title}</p>
        <p className="text-sm text-muted">{[duration, degree].filter(Boolean).join(' · ')}</p>
      </div>

      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat
          label="NIRF rank"
          value={info?.ranking ? `#${info.ranking.nirfRank}` : '—'}
          note={info?.ranking ? `Engineering ${info.ranking.year}` : 'Not in top 100'}
        />
        <Stat label="Closing rank" value={number(latest.closing)} note={`${latest.year}, round ${latest.round}`} />
        <Stat
          label="Median package"
          value={salary ? `₹${Number((salary / 100000).toFixed(2))} LPA` : '—'}
          note={salary ? `NIRF ${info!.placement!.year}` : 'Not available'}
        />
        <Stat label="Your rank" value={number(o.rank)} note={`${o.seat}, ${o.quota}`} />
      </dl>

      <div className="space-y-3">
        <div>
          <p className="flex justify-between gap-2 text-sm font-semibold">
            <span>Seat chance: {chance.label}</span>
            <span>
              {margin}% {o.rank <= o.median ? 'inside' : 'past'} the cutoff
            </span>
          </p>
          <div className="mt-1 flex gap-1" aria-hidden>
            {[1, 2, 3].map((step) => (
              <span key={step} className={`h-3 flex-1 rounded-full ${step <= chance.filled ? `${chance.colour} border-2 border-navy` : 'bg-beige'}`} />
            ))}
          </div>
        </div>
        <div>
          <p className="flex justify-between gap-2 text-sm font-semibold">
            <span>Interest match{branchName && `: ${branchName}`}</span>
            <span>{match === undefined ? noMatch : `${match}%`}</span>
          </p>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-beige" aria-hidden>
            <div className="h-full rounded-full bg-gold" style={{ width: `${match ?? 0}%` }} />
          </div>
        </div>
      </div>

      {o.years.length > 1 && (
        <p className="text-sm text-muted">
          By year: {o.years.map((y) => `${y.year} (round ${y.round}): ${number(y.closing)}`).join(' · ')}
        </p>
      )}

      <button
        type="button"
        aria-pressed={inList}
        aria-label={`${inList ? 'Remove from' : 'Add to'} my list: ${o.institute}, ${o.programme}`}
        className={`btn ${inList ? 'btn-primary' : 'btn-secondary'}`}
        onClick={onToggle}
      >
        {inList ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
        {inList ? 'In my list' : 'Add to my list'}
      </button>
    </li>
  );
}
