import { Link, useNavigate } from 'react-router';
import { Comparison, SaveButton } from '../components/ui';
import { useBranchData } from '../lib/branchData';
import { dimensionIds, dimensionLabel, questions } from '../lib/catalog';
import { pairsFor } from '../lib/pairs';
import { savedResult, type Ranked } from '../lib/scoring';
import { useSaved } from '../lib/storage';

const MESSAGES = {
  incomplete: 'Not enough questions have a rating for a fair result. Answer more of them; "Not sure" is not scored.',
  uniform: 'Your ratings are almost all the same, so they cannot separate branches. Compare what excites you with what drains you.',
  close: 'These branches are very close. Treat the order as a tie and compare their daily tasks.',
  'no-scores': 'Branch scores have not been added yet, so no branches are ranked. Your interest pattern is below.',
  ok: '',
};

const GROUPS: [string, (v: number) => boolean][] = [
  ['You enjoy these most', (v) => v >= 0.7],
  ['Some interest', (v) => v >= 0.45 && v < 0.7],
  ['Less interest', (v) => v < 0.45],
];

export default function Results() {
  const { saved, setQuiz } = useSaved();
  const { loading, scores, find, name } = useBranchData();
  const navigate = useNavigate();
  const { mode, answers } = saved.quiz;

  if (loading) return <p role="status">Loading branch data…</p>;

  const result = savedResult(questions, mode, answers, dimensionIds, scores);
  const blocked = result.status === 'incomplete' || result.status === 'uniform';
  const labels = (ids: string[]) => ids.map((d) => dimensionLabel(d).toLowerCase()).join('; ');

  const reason = (r: Ranked) =>
    r.matches.length
      ? `It uses a lot of what you rated highly: ${labels(r.matches)}.`
      : 'Its overall pattern is near yours, although no single interest stands out.';

  const drawback = (r: Ranked) =>
    find(r.branchId)?.tolerates?.[0] ??
    (r.frictions.length
      ? `It also uses a lot of something you rated low: ${labels(r.frictions.slice(0, 1))}.`
      : 'No trade-off has been written for this branch yet. Ask a current student what they find hardest.');

  return (
    <section className="max-w-3xl space-y-6">
      <h1>{blocked ? 'Not enough to go on yet' : 'Your results'}</h1>
      {MESSAGES[result.status] && (
        <p role="status" className="border-l-2 border-gold pl-4">
          {MESSAGES[result.status]}
        </p>
      )}

      {result.fromQuick && (
        <p className="card">
          These are your quick quiz results. Rate more of the detailed questions to update them.
        </p>
      )}

      {result.top.length > 0 && (
        <>
          <ol>
            {result.top.map((r, i) => (
              <li key={r.branchId} className="rule space-y-2 py-5">
                <div className="flex items-start justify-between gap-3">
                  <h2>
                    {i + 1}. <Link to={`/branches/${r.branchId}`}>{name(r.branchId)}</Link>
                  </h2>
                  <SaveButton list="branches" id={r.branchId} label={name(r.branchId)} />
                </div>
                {r.tiedWithPrevious && <span className="tag">Tied with the one above</span>}
                <p>
                  <strong>Why:</strong> {reason(r)}
                </p>
                <p>
                  <strong>Trade-off:</strong> {drawback(r)}
                </p>
              </li>
            ))}
          </ol>
          {pairsFor(result.top.map((r) => r.branchId)).map((card) => (
            <Comparison key={card.title} card={card} />
          ))}
        </>
      )}

      {!blocked && (
        <div className="rule space-y-4 pt-5">
          <h2>Your interest pattern</h2>
          {GROUPS.map(([title, test]) => {
            const ids = dimensionIds.filter((d) => d in result.profile && test(result.profile[d]));
            return ids.length ? (
              <div key={title}>
                <h3>{title}</h3>
                <p>{ids.map(dimensionLabel).join(' · ')}</p>
              </div>
            ) : null;
          })}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Link to="/" className="btn btn-primary">Go to dashboard</Link>
        {mode === 'quick' && (
          <Link to="/quiz" className="btn btn-secondary">
            Continue to the detailed quiz
          </Link>
        )}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setQuiz({ index: 0, answers: {} });
            navigate('/quiz');
          }}
        >
          Start over
        </button>
        {blocked && <ReviewButton />}
      </div>
    </section>
  );
}

/** Reopens the quiz at question 1 with every answer kept. */
function ReviewButton() {
  const { setQuiz } = useSaved();
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className="btn btn-secondary"
      onClick={() => {
        setQuiz({ index: 0 });
        navigate('/quiz?review=1');
      }}
    >
      Go back and adjust
    </button>
  );
}
