import { ExternalLink } from 'lucide-react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import MockRound from '../components/MockRound';
import { useSaved } from '../lib/storage';
import { JOSAA_2026, JOSAA_2027, JOSAA_LINKS } from '../data/counselling';

const TABS = [
  ['schedule', 'JoSAA 2027 schedule'],
  ['mock', 'Mock round'],
  ['how', 'How it works'],
  ['links', 'Official links'],
] as const;

const STEPS: [string, string][] = [
  ['Register', 'Log in on the JoSAA site with your JEE details after the results are out.'],
  ['Fill choices', 'List institute and programme pairs in the order you want them. Add as many as you would accept.'],
  ['Check mock allocations', 'JoSAA shows mock results before Round 1. Use them to fix your order.'],
  ['Get a seat', 'Each round, you get your highest choice that your rank allows. Pay the fee and upload documents by the deadline, or you lose it.'],
  ['Freeze, Float or Slide', 'Freeze keeps this seat. Float looks for a higher choice at any institute. Slide looks for a higher choice at the same institute.'],
  ['Report', 'Finish the reporting steps for your final seat. NIT+ seats left over go to CSAB special rounds.'],
];

function Dates({ rows }: { rows: [string, string][] }) {
  return (
    <ol>
      {rows.map(([date, event]) => (
        <li key={event} className="rule flex gap-4 py-3">
          <strong className="w-24 shrink-0">{date}</strong>
          <span>{event}</span>
        </li>
      ))}
    </ol>
  );
}

export default function CounsellingDetail() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const { saved } = useSaved();
  if (id !== 'josaa' || saved.stream !== 'engineering') return <Navigate to="/counselling" replace />;
  const tab = TABS.find(([t]) => t === params.get('tab'))?.[0] ?? 'schedule';

  return (
    <section className="max-w-3xl space-y-6">
      <Link to="/counselling">All counsellings</Link>
      <h1>JoSAA</h1>
      <div className="flex flex-wrap gap-3">
        {TABS.map(([t, label]) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            className={`btn ${tab === t ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setParams({ tab: t })}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'schedule' && (
        <div className="space-y-6">
          {JOSAA_2027.length ? (
            <Dates rows={JOSAA_2027} />
          ) : (
            <div className="card">
              <h2>Not announced yet</h2>
              <p>
                We found no official JoSAA 2027 schedule when we checked on 1 January 2027. Watch the{' '}
                <a href="https://josaa.nic.in/" target="_blank" rel="noopener noreferrer">official JoSAA site</a>.
              </p>
            </div>
          )}
          <div>
            <h2>What happened in 2026</h2>
            <p className="text-sm text-muted">Last year's dates, for an idea of the timing. They are not the 2027 dates.</p>
            <Dates rows={JOSAA_2026} />
          </div>
        </div>
      )}

      {tab === 'mock' && <MockRound />}

      {tab === 'how' && (
        <div className="space-y-3">
          <ol className="space-y-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="card">
                <h3>{i + 1}. {title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted">A short summary. The official business rules decide what actually applies.</p>
        </div>
      )}

      {tab === 'links' && (
        <ul>
          {JOSAA_LINKS.map(([label, url]) => (
            <li key={url} className="rule py-3">
              <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-2">
                {label} <ExternalLink size={14} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
