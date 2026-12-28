import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { en } from '../i18n/en';
import { branches, questions, type Mode } from './data';
import { scoreQuiz, type AnswerMap } from './scoring';

interface Props {
  answers: AnswerMap;
  mode: Mode;
  onAdjust: () => void;
  onUpgrade: () => void;
  onRestart: () => void;
}

export default function ResultsScreen({ answers, mode, onAdjust, onUpgrade, onRestart }: Props) {
  // Runs entirely in the browser
  const result = scoreQuiz(questions, answers, branches, mode);
  const blocked = result.status === 'incomplete' || result.status === 'uniform';

  return (
    <section className="space-y-6">
      <h1>{blocked ? en.results.needMore : en.results.title}</h1>
      {result.message && (
        <p role="status" className="border-l-2 border-gold pl-4">
          {result.message}
        </p>
      )}

      {!blocked && (
        <>
          <ol>
            {result.top5.map((b, i) => (
              <li key={b.branch_family} className="rule grid grid-cols-[2rem_1fr] py-6">
                <span className="eyebrow pt-1" aria-hidden>
                  {i + 1}
                </span>
                <article className="space-y-3">
                  <div>
                    <h2>{en.branches[b.branch_family] ?? b.branch_family}</h2>
                    <p className="eyebrow">{b.fitLabel}</p>
                  </div>
                  <div>
                    <h3 className="text-base">{en.results.why}</h3>
                    <ul className="list-disc pl-5">
                      {b.reasons.map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-base">{en.results.drawback}</h3>
                    <p>{b.drawback}</p>
                  </div>
                </article>
              </li>
            ))}
          </ol>
          <p className="text-muted">{en.results.note}</p>
        </>
      )}

      <div className="flex flex-wrap gap-3">
        {mode === 'quick' && (
          <button type="button" onClick={onUpgrade} className="btn btn-primary">
            {en.results.upgrade}
            <ArrowRight size={18} aria-hidden />
          </button>
        )}
        <button type="button" onClick={onAdjust} className="btn btn-secondary">
          <ArrowLeft size={18} aria-hidden />
          {en.results.adjust}
        </button>
        <button type="button" onClick={onRestart} className="btn btn-secondary">
          <RotateCcw size={18} aria-hidden />
          {en.restart}
        </button>
      </div>
    </section>
  );
}