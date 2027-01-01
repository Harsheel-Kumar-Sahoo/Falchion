import { ChevronRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router';
import { COUNSELLINGS, findCounselling } from '../data/counselling';
import { useSaved } from '../lib/storage';

export default function Counselling() {
  const { saved } = useSaved();

  if (!saved.stream) return null;
  const mine = findCounselling(saved.stream, saved.counselling);
  // The chosen counselling comes first
  const list = [...COUNSELLINGS[saved.stream]].sort((x, y) => Number(y === mine) - Number(x === mine));

  return (
    <section className="max-w-3xl space-y-6">
      <h1>Counselling support</h1>
      <p>
        Your counselling is <strong>{mine?.name}</strong>. <Link to="/settings">Change it in Settings</Link>.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {list.map((c) => {
          const full = c.id === 'josaa';
          const body = (
            <>
              <span className="flex flex-wrap gap-2">
                <span className="tag">{c.where}</span>
                {c === mine && <span className="chip bg-lilac">Yours</span>}
                {full && <span className="chip bg-lime">Mock round</span>}
              </span>
              <strong className="flex items-center gap-1 font-serif text-2xl font-extrabold leading-tight">
                {c.name}
                {full ? <ChevronRight size={22} aria-hidden /> : <ExternalLink size={16} aria-hidden />}
              </strong>
              <span>{c.about}</span>
              <span className="text-sm text-muted">Through: {c.through}</span>
            </>
          );
          const look = 'card flex h-full flex-col gap-2 no-underline';
          return (
            <li key={c.id}>
              {full ? (
                <Link to={`/counselling/${c.id}`} className={look}>{body}</Link>
              ) : (
                <a href={c.url} target="_blank" rel="noopener noreferrer" className={look}>{body}</a>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-muted">
        Rules, dates and fees change every year. Check them on the official site. Falchion is not affiliated with any
        counselling authority.
      </p>
    </section>
  );
}
