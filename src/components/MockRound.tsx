/** A practice allotment using your JoSAA list and last year's closing ranks. */
import { useState } from 'react';
import { Link } from 'react-router';
import stateData from '../data/institute_states.json';
import { mockRound, roundsIn, type Outcome } from '../lib/history';
import { useSaved } from '../lib/storage';
import { useCutoffs } from '../lib/useCutoffs';
import { seatName } from './RankHistory';

const STATES = stateData as Record<string, string[]>;
const LABEL: Record<Outcome, string> = {
  allotted: 'Allotted',
  past: 'Rank too high',
  'no-seat': 'No seat to check',
  'not-reached': 'Not considered',
};
const number = (n: number) => n.toLocaleString('en-IN');

export default function MockRound() {
  const { saved } = useSaved();
  const data = useCutoffs();
  const [picked, setPicked] = useState('');
  const [ran, setRan] = useState(false);
  const choices = saved.choices.filter((c) => c.counselling === 'JoSAA');

  if (data === undefined) return <p role="status">Loading…</p>;
  if (data === null) return <p className="card">Cutoff data has not been added yet.</p>;

  const missing = !saved.profile.homeState || (!saved.profile.main.common && !saved.profile.advanced.common);
  if (missing || choices.length === 0) {
    return (
      <div className="card space-y-3">
        <p>The mock round needs two things:</p>
        <ul className="list-disc pl-5">
          <li>Your JEE rank and Class 12 state {missing ? '(not added yet)' : '(done)'}</li>
          <li>At least one JoSAA choice in your list {choices.length ? '(done)' : '(not added yet)'}</li>
        </ul>
        <div className="flex flex-wrap gap-3">
          {missing && <Link to="/profile" className="btn btn-primary">Add my ranks</Link>}
          {!choices.length && <Link to="/predict" className="btn btn-primary">Add colleges</Link>}
        </div>
      </div>
    );
  }

  const rounds = roundsIn(data);
  const key = (r: { year: number; round: number }) => `${r.year}-${r.round}`;
  const current = rounds.find((r) => key(r) === picked) ?? rounds[0];
  const lines = ran ? mockRound(data, choices, saved.profile, STATES, current.year, current.round) : [];
  const won = lines.find((l) => l.outcome === 'allotted');

  return (
    <div className="space-y-4">
      {data.sample && <p role="alert" className="card font-semibold">SAMPLE data. These colleges and ranks are made up.</p>}
      <p>
        This goes down your list from the top, like JoSAA does, and stops at the first seat your rank would have got in
        the round you pick. It is practice only: this year's cutoffs will be different.
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <label className="block text-sm font-semibold">
          Use closing ranks from
          <select className="font-normal" value={key(current)} onChange={(e) => { setPicked(e.target.value); setRan(false); }}>
            {rounds.map((r) => (
              <option key={key(r)} value={key(r)}>JoSAA {r.year} Round {r.round}</option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn-primary" onClick={() => setRan(true)}>Run mock round</button>
        <Link to="/preferences" className="btn btn-secondary">Edit my list</Link>
      </div>

      {ran && (
        <div role="status" className="card bg-lime text-ink">
          {won ? (
            <>
              <p className="font-semibold">Practice result: choice {lines.indexOf(won) + 1}</p>
              <h3 className="text-xl">{won.choice.institute}</h3>
              <p>{won.choice.programme}</p>
            </>
          ) : (
            <p className="font-semibold">No seat in this practice round. Add more choices you would be happy to take.</p>
          )}
        </div>
      )}

      <ol>
        {lines.map((l, i) => (
          <li key={l.choice.id} className="rule space-y-1 py-3">
            <p className="flex flex-wrap items-center gap-2">
              <span className="eyebrow">Choice {i + 1}</span>
              <span className={`tag ${l.outcome === 'allotted' ? 'bg-lime text-ink' : ''}`}>{LABEL[l.outcome]}</span>
            </p>
            <h3>{l.choice.institute}</h3>
            <p>{l.choice.programme}</p>
            {l.seat && (
              <p className="text-sm text-muted">
                Your rank {number(l.seat.rank!)}, closing rank {number(l.seat.closing)} ({seatName(l.seat)})
              </p>
            )}
            {l.outcome === 'no-seat' && (
              <p className="text-sm text-muted">
                No seat in this round matches your details. For IITs, check that your JEE Advanced rank is added.
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
