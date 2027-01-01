import { FileDown, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import RankHistory from '../components/RankHistory';
import SortableList from '../components/SortableList';
import infoData from '../data/institute_info.json';
import { useBranchData } from '../lib/branchData';
import { dimensionIds, questions } from '../lib/catalog';
import type { Choice } from '../lib/preferences';
import { rankOptions, type InstituteInfo } from '../lib/ranking';
import { questionsFor, scoreQuiz } from '../lib/scoring';
import { useSaved } from '../lib/storage';
import { useCutoffs } from '../lib/useCutoffs';
import stateData from '../data/institute_states.json';

export default function Preferences() {
  const { saved, setChoices } = useSaved();
  const { scores } = useBranchData();
  const [message, setMessage] = useState('');
  const data = useCutoffs();
  const { choices, ranking } = saved;

  const quiz = scoreQuiz(questionsFor(questions, saved.quiz.mode), saved.quiz.answers, dimensionIds, scores);
  const quizBranches = quiz.top.map((r) => r.branchId);

  // JoSAA and CSAB are separate counsellings, so each has its own order
  const listOf = (counselling: Choice['counselling']) => choices.filter((c) => c.counselling === counselling);
  const replace = (counselling: Choice['counselling'], list: Choice[]) => {
    const others = choices.filter((c) => c.counselling !== counselling);
    setChoices(counselling === 'JoSAA' ? [...list, ...others] : [...others, ...list]);
    setMessage('');
  };

  const suggest = () => {
    if (!window.confirm('Replace your current order with a suggested one?')) return;
    setChoices(
      (['JoSAA', 'CSAB'] as const).flatMap((c) =>
                rankOptions(listOf(c), ranking, quizBranches, infoData as Record<string, InstituteInfo>, saved),
      ),
    );
    setMessage('Ordered by your priorities. You can still move anything.');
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
          <button type="button" className="btn btn-secondary" onClick={suggest}>
            Order by my priorities
          </button>
          <Link to="/priorities" className="btn btn-secondary">Change priorities</Link>
        </div>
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