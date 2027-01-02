/**
 * College pages for streams other than engineering. Only medical has data so far (a research pilot);
 * the others say so instead of showing made-up colleges.
 */
import { ArrowDown, ArrowUp, Bookmark, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import cutoffs from '../data/medical/cutoffs.json';
import info from '../data/medical/institute_info.json';
import location from '../data/medical/institute_location.json';
import aiims from '../data/medical/reports/aiims-new-delhi.json';
import bhu from '../data/medical/reports/ims-bhu.json';
import { MEDICAL_SCHEDULE } from '../data/medical/schedule';
import { chosenCounsellings } from '../data/counselling';
import { useSaved } from '../lib/storage';
import { streamName } from '../lib/streams';

type Row = [number, number, string, string, string, string, number, string, number];
type Info = { ranking: { nirfRank: number | null }; fees: { annualFeeInr: number | null } };

const ROWS = cutoffs.rows as unknown as Row[];
const INFO = info as Record<string, Info>;
const STATES = location as Record<string, string>;
const REPORTS: Record<string, typeof aiims> = {
  'All India Institute of Medical Sciences, New Delhi': aiims,
  'Institute of Medical Sciences, Banaras Hindu University': bhu,
};

export type View = 'mine' | 'list' | 'shortlist' | 'explore';
const TITLE: Record<View, string> = { mine: 'See my colleges', list: 'My list', shortlist: 'Shortlist', explore: 'Explore' };

export default function StreamColleges({ view }: { view: View }) {
  const { saved, setColleges, setLiked } = useSaved();
  const [search, setSearch] = useState('');
  const mine = chosenCounsellings(saved);

  if (saved.stream !== 'medical') {
    return (
      <section className="max-w-3xl space-y-4">
        <h1>{TITLE[view]}</h1>
        <p className="card">
          {streamName(saved.stream)} college data is not added yet. Check the official sites of your counsellings for now.
        </p>
        <Link to="/counselling" className="btn btn-primary">Open counselling</Link>
      </section>
    );
  }

  const rank = saved.profile.scores?.neetRank;
  const category = saved.profile.category === 'OPEN' ? 'Open' : saved.profile.category;
  // Closing ranks for your counsellings (the pilot has none for state counsellings yet)
  const names = mine.map((c) => c.name.split(' ')[0]);
  const rowsFor = (i: number) =>
    ROWS.filter((r) => r[0] === i && (r[3] === 'Open' || r[3] === category)).sort((a, b) => b[6] - a[6] || b[7].localeCompare(a[7]));
  const within = (i: number) => rowsFor(i).some((r) => names.includes(r[5]) && rank !== undefined && rank <= r[8]);

  const key = (r: Row) => `${cutoffs.institutes[r[0]]}|${cutoffs.programmes[r[1]]}`;
  const toggle = (list: string[], save: (l: string[]) => void, id: string) =>
    save(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const warning = (
    <p role="alert" className="card font-semibold">
      Pilot data for {cutoffs.institutes.length} institutes, from unofficial websites and not checked. Confirm on the
      official portals before you decide anything.
    </p>
  );

  if (view === 'list') {
    const move = (i: number, by: number) => {
      const next = [...saved.colleges];
      [next[i], next[i + by]] = [next[i + by], next[i]];
      setColleges(next);
    };
    return (
      <section className="max-w-3xl space-y-4">
        <h1>My list</h1>
        {!saved.colleges.length && <p className="card">Your list is empty. <Link to="/predict">Add colleges</Link>.</p>}
        <ol>
          {saved.colleges.map((id, i) => {
            const [institute, course] = id.split('|');
            return (
              <li key={id} className="rule space-y-2 py-3">
                <p className="eyebrow">Choice {i + 1}</p>
                <h2 className="text-xl">{institute}</h2>
                <p>{course}</p>
                <div className="flex gap-2">
                  <button type="button" aria-label="Move up" className="btn btn-secondary" disabled={i === 0} onClick={() => move(i, -1)}>
                    <ArrowUp size={18} aria-hidden />
                  </button>
                  <button type="button" aria-label="Move down" className="btn btn-secondary" disabled={i === saved.colleges.length - 1} onClick={() => move(i, 1)}>
                    <ArrowDown size={18} aria-hidden />
                  </button>
                  <button type="button" aria-label={`Remove ${institute}`} className="btn btn-secondary ml-auto" onClick={() => toggle(saved.colleges, setColleges, id)}>
                    <Trash2 size={18} aria-hidden />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    );
  }

  const q = search.trim().toLowerCase();
  const shown = cutoffs.institutes
    .map((name, i) => ({ name, i }))
    .filter(({ name, i }) => {
      if (view === 'shortlist') return saved.liked.includes(name);
      if (view === 'mine') return within(i);
      return !q || `${name} ${STATES[name]}`.toLowerCase().includes(q);
    });

  return (
    <section className="max-w-3xl space-y-6">
      <h1>{TITLE[view]}</h1>
      {warning}
      {view === 'mine' && rank === undefined && (
        <p className="card">Add your NEET UG rank to see your colleges. <Link to="/settings">Add it in Settings</Link>.</p>
      )}
      {view === 'mine' && rank !== undefined && (
        <p>
          NEET rank {rank.toLocaleString('en-IN')}, {category} seats, {mine.map((c) => c.name).join(', ')}.
        </p>
      )}
      {view === 'explore' && (
        <label className="block text-sm font-semibold">
          Search by college or state
          <input type="search" className="font-normal" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      )}
      {!shown.length && (view !== 'mine' || rank !== undefined) && (
        <p className="card">
          {view === 'shortlist' ? 'Nothing shortlisted yet.' : view === 'mine' ? 'No college in this pilot data is within your rank.' : 'No college matches.'}
        </p>
      )}

      <ul className="space-y-4">
        {shown.map(({ name, i }) => {
          const rows = rowsFor(i);
          const fee = INFO[name]?.fees.annualFeeInr;
          const nirf = INFO[name]?.ranking.nirfRank;
          const liked = saved.liked.includes(name);
          const courses = [...new Set(rows.map(key))];
          return (
            <li key={name} className="card space-y-2">
              <h2 className="text-xl">{name}</h2>
              <p className="text-sm text-muted">
                {STATES[name]} · NIRF Medical 2025: {nirf ?? 'Not available'} · Yearly fee:{' '}
                {fee ? `₹${fee.toLocaleString('en-IN')}` : 'Not available'}
              </p>
              {!rows.length && <p className="text-sm">Closing ranks not available yet.</p>}
              <ul className="text-sm">
                {rows.map((r) => (
                  <li key={r.join('|')}>
                    {cutoffs.programmes[r[1]]} · {r[5]} {r[6]} {r[7]} · {r[3]}: <strong>{r[8].toLocaleString('en-IN')}</strong>
                    {rank !== undefined && <span className="chip ml-2">{rank <= r[8] ? 'Within' : 'Beyond'}</span>}
                  </li>
                ))}
              </ul>
              {REPORTS[name] && (
                <details>
                  <summary className="min-h-11 cursor-pointer font-semibold">About this institute</summary>
                  <p>{REPORTS[name].summary}</p>
                </details>
              )}
              <div className="flex flex-wrap gap-3">
                {courses.map((id) => (
                  <button key={id} type="button" aria-pressed={saved.colleges.includes(id)} className="btn btn-secondary" onClick={() => toggle(saved.colleges, setColleges, id)}>
                    <Plus size={18} aria-hidden /> {saved.colleges.includes(id) ? 'In my list' : 'Add to my list'}: {id.split('|')[1]}
                  </button>
                ))}
                <button type="button" aria-pressed={liked} className={`btn ${liked ? 'btn-primary' : 'btn-secondary'}`} onClick={() => toggle(saved.liked, setLiked, name)}>
                  <Bookmark size={18} aria-hidden /> {liked ? 'Shortlisted' : 'Shortlist'}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {view === 'explore' &&
        mine.map((c) => {
          const dates = MEDICAL_SCHEDULE[c.id];
          return (
            dates && (
              <details key={c.id}>
                <summary className="min-h-11 cursor-pointer font-semibold">{c.name} 2026 dates (not checked)</summary>
                <dl className="space-y-2">
                  {dates.map(([date, event]) => (
                    <div key={event} className="stat">
                      <dt className="text-sm text-muted">{date}</dt>
                      <dd className="font-semibold">{event}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            )
          );
        })}
    </section>
  );
}
