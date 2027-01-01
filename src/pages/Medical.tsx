/** NEET UG colleges from the research pilot: closing ranks, fees, reports and round dates. */
import { useState } from 'react';
import { Navigate } from 'react-router';
import cutoffs from '../data/medical/cutoffs.json';
import info from '../data/medical/institute_info.json';
import location from '../data/medical/institute_location.json';
import aiims from '../data/medical/reports/aiims-new-delhi.json';
import bhu from '../data/medical/reports/ims-bhu.json';
import { MEDICAL_SCHEDULE } from '../data/medical/schedule';
import { findCounselling } from '../data/counselling';
import { useSaved } from '../lib/storage';

type Row = [number, number, string, string, string, string, number, string, number];
type Info = { ranking: { nirfRank: number | null }; fees: { annualFeeInr: number | null } };

const ROWS = cutoffs.rows as unknown as Row[];
const INFO = info as Record<string, Info>;
const STATES = location as Record<string, string>;
const REPORTS: Record<string, typeof aiims> = {
  'All India Institute of Medical Sciences, New Delhi': aiims,
  'Institute of Medical Sciences, Banaras Hindu University': bhu,
};

export default function Medical() {
  const { saved } = useSaved();
  const [rank, setRank] = useState('');
  const [category, setCategory] = useState('Open');
  if (saved.stream !== 'medical') return <Navigate to="/" replace />;

  const mine = Number(rank);
  const schedule = MEDICAL_SCHEDULE[saved.counselling];
  const categories = [...new Set(ROWS.map((r) => r[3]))];

  return (
    <section className="max-w-3xl space-y-6">
      <h1>Medical colleges</h1>
      <p role="alert" className="card font-semibold">
        Pilot data for 10 institutes. Ranks, fees and NIRF positions come from unofficial websites and have not been
        checked. Confirm them on the official portals before you decide anything.
      </p>

      <div className="flex flex-wrap gap-4">
        <label className="text-sm font-semibold">
          NEET All India Rank
          <input type="number" min={1} value={rank} onChange={(e) => setRank(e.target.value)} className="font-normal" />
        </label>
        <label className="text-sm font-semibold">
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="font-normal">
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>

      <ul className="space-y-4">
        {cutoffs.institutes.map((name, i) => {
          const rows = ROWS.filter((r) => r[0] === i && (r[3] === 'Open' || r[3] === category))
            .sort((a, b) => b[6] - a[6] || b[7].localeCompare(a[7]));
          const fee = INFO[name]?.fees.annualFeeInr;
          const nirf = INFO[name]?.ranking.nirfRank;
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
                    {mine > 0 && <span className="chip ml-2">{mine <= r[8] ? 'Within' : 'Beyond'}</span>}
                  </li>
                ))}
              </ul>
              {REPORTS[name] && (
                <details>
                  <summary className="min-h-11 cursor-pointer font-semibold">About this institute</summary>
                  <p>{REPORTS[name].summary}</p>
                </details>
              )}
            </li>
          );
        })}
      </ul>

      <h2>{findCounselling(saved.stream, saved.counselling)?.name} 2026 dates</h2>
      {schedule ? (
        <dl className="space-y-2">
          {schedule.map(([date, event]) => (
            <div key={event} className="stat">
              <dt className="text-sm text-muted">{date}</dt>
              <dd className="font-semibold">{event}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p>Dates are not added yet.</p>
      )}
    </section>
  );
}
