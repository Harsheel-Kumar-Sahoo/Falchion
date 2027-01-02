import { FileDown, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import FactorSelect from '../components/FactorSelect';
import RankHistory from '../components/RankHistory';
import SortableList from '../components/SortableList';
import infoData from '../data/institute_info.json';
import type { Choice } from '../lib/preferences';
import { CRITERIA, LOCATIONS, rankOptions, typeOf, type Criterion, type InstituteInfo } from '../lib/ranking';
import { useMyList } from '../lib/useMyList';
import { useSaved } from '../lib/storage';
import stateData from '../data/institute_states.json';

const INFO = infoData as Record<string, InstituteInfo>;

export default function Preferences() {
  const { saved, setChoices } = useSaved();
  const location = useLocation();
  const [message, setMessage] = useState(location.state?.sorted ? 'Sorted by your priorities. You can still move anything.' : '');
  const [only, setOnly] = useState<Criterion | ''>('');
  const { data, choices, quizBranches } = useMyList();
  const { ranking } = saved;

  // JoSAA and CSAB are separate counsellings, so each has its own order
  const listOf = (counselling: Choice['counselling']) => choices.filter((c) => c.counselling === counselling);
  const replace = (counselling: Choice['counselling'], list: Choice[]) => {
    const others = choices.filter((c) => c.counselling !== counselling);
    setChoices(counselling === 'JoSAA' ? [...list, ...others] : [...others, ...list]);
    setMessage('');
  };

  const sortedBy = (c: Criterion, counselling: Choice['counselling']) =>
    rankOptions(listOf(counselling), [c, ...ranking.filter((x) => x !== c)].slice(0, 1), quizBranches, INFO, saved);

  /** The figure a one-factor view is based on, so the order can be checked. */
  const reason = (x: Choice, c: Criterion) => {
    if (c === 'placement') {
      const salary = INFO[x.institute]?.placement?.medianSalaryInr;
      return salary ? `Median package ₹${Number((salary / 100000).toFixed(2))} LPA` : 'Median package not available';
    }
    if (c === 'chance') return `Seat chance: ${x.band}`;
    if (c === 'home') return LOCATIONS[x.institute] ?? 'State not available';
    if (c === 'interest') return quizBranches.includes(x.branchId) ? 'One of your quiz branches' : 'Not in your quiz branches';
    return typeOf(x.institute);
  };

  if (choices.length === 0) {
    return (
      <section className="space-y-4">
        <h1>Your preference list</h1>
        <p>Your list is empty. Add colleges from your results.</p>
        <Link to="/predict" className="btn btn-primary">
          Go to college results
        </Link>
      </section>
    );
  }

  const firstSafe = listOf('JoSAA').findIndex((c) => c.band === 'Safe');

  return (
    <section className="max-w-3xl space-y-6">
      <h1>Your preference list</h1>
      <p className="no-print">
        Put what you want most at the top. JoSAA considers your choices from the top down, so anything below a seat you get
        is not considered.
      </p>

      <div className="no-print card space-y-3">
        <div className="flex flex-wrap gap-3">
          <Link to="/priorities?from=list" className="btn btn-secondary">Sort my list by priorities</Link>
        </div>
        <FactorSelect value={only} quizBranches={quizBranches} all="My current order" onChange={(v) => { setOnly(v); setMessage(''); }} />
        <p className="text-sm text-muted">Closing ranks from different seat types or exams are not directly comparable.</p>
      </div>
      <p role="status" className="no-print text-sm">
        {message}
      </p>

      {firstSafe === -1 && listOf('JoSAA').length > 0 && (
        <p className="no-print card">Your list has no Safe option. Think about adding one you would be happy to take, near the bottom.</p>
      )}
      {firstSafe > -1 && firstSafe < listOf('JoSAA').length - 1 && (
        <p className="no-print card">
          Choice {firstSafe + 1} is marked Safe. Check that you would really prefer it to everything listed below it.
        </p>
      )}

      {(['JoSAA', 'CSAB'] as const).map((counselling) => {
        const list = listOf(counselling);
        if (!list.length) return null;
        if (only) {
          return (
            <div key={counselling}>
              <h2>{counselling}: only {CRITERIA[only].title}</h2>
              <ol>
                {sortedBy(only, counselling).map((c, i) => (
                  <li key={c.id} className="print-item rule py-4">
                    <p className="eyebrow">{i + 1} · {reason(c, only)}</p>
                    <h3>{c.institute}</h3>
                    <p>{c.programme}</p>
                  </li>
                ))}
              </ol>
            </div>
          );
        }
        return (
          <div key={counselling}>
            <h2>
              {counselling} choices ({list.length})
            </h2>
            <SortableList
              items={list}
              idOf={(c) => c.id}
              labelOf={(c) => `${c.institute}, ${c.programme}`}
              onChange={(next) => replace(counselling, next)}
              render={(c, i) => (
                <>
                  <p className="eyebrow">Choice {i + 1} · {c.band}</p>
                  <h3>{c.institute}</h3>
                  <p>{c.programme}</p>
                  <RankHistory data={data} choice={c} profile={saved.profile} states={stateData as Record<string, string[]>} />
                </>
              )}
              extra={(c) => (
                <button
                  type="button"
                  className="ml-auto inline-flex size-11 cursor-pointer items-center justify-center rounded-sm border border-navy/30"
                  aria-label={`Remove: ${c.institute}, ${c.programme}`}
                  onClick={() => replace(counselling, list.filter((x) => x.id !== c.id))}
                >
                  <Trash2 size={18} aria-hidden />
                </button>
              )}
            />
          </div>
        );
      })}

      {only && (
        <div className="no-print space-y-2">
          <p className="text-sm text-muted">This is only a view. Your saved order has not changed. Ties go by closing rank.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setChoices((['JoSAA', 'CSAB'] as const).flatMap((c) => sortedBy(only, c)));
              setOnly('');
              setMessage('Saved as your order.');
            }}
          >
            Save this as my order
          </button>
        </div>
      )}

      <p className="text-sm">
        Based on past closing ranks, which do not guarantee admission. Check every choice on the official JoSAA or CSAB
        portal. Falchion is not affiliated with JoSAA or CSAB.
      </p>
      <div className="no-print space-y-2">
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <FileDown size={18} aria-hidden />
          Save as PDF
        </button>
        <p className="text-sm text-muted">In the print window, choose “Save as PDF” as the printer.</p>
      </div>
    </section>
  );
}