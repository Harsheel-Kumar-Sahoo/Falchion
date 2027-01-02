import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { questions } from '../lib/catalog';
import { questionsFor, type Answer, type Mode } from '../lib/scoring';
import { useSaved } from '../lib/storage';

const CHOICES: [Answer, string][] = [
  [1, 'Would strongly dislike it'],
  [2, 'Would dislike it'],
  [3, 'Neutral'],
  [4, 'Would enjoy it'],
  [5, 'Would strongly enjoy it'],
  ['not-sure', 'Not sure'],
];

export default function Quiz() {
  const { saved, setQuiz, setOnboarded } = useSaved();
  const { mode, index, answers } = saved.quiz;
  const [params] = useSearchParams();
  const [started, setStarted] = useState(params.has('review'));
  const navigate = useNavigate();
  const heading = useRef<HTMLHeadingElement>(null);
  const list = questionsFor(questions, mode);
  const question = list[index] ?? list[0];
  const answer = answers[question.id];
  const finish = () => {
    setOnboarded(true);
    navigate('/results');
  };

  useEffect(() => {
    heading.current?.focus();
  }, [started, question.id]);

  // Continue at the first unanswered question, so nothing is asked twice
  function start(next: Mode) {
    const first = questionsFor(questions, next).findIndex((q) => answers[q.id] === undefined);
    setQuiz({ mode: next, index: Math.max(first, 0) });
    if (first === -1) finish();
    else setStarted(true);
  }

  if (!started) {
    const count = Object.keys(answers).length;
    return (
      <section className="max-w-2xl space-y-5">
        {!saved.onboarded && <p className="eyebrow">Step 3 of 3</p>}
        <h1>Interest quiz</h1>
        <p>
          Rate how much you would enjoy each activity. It takes no special knowledge. This is an exploration guide, not a
          validated psychometric test.
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn-primary py-2" onClick={() => start('quick')}>
            Quick quiz (20 questions, about 5 min)
          </button>
          <button type="button" className="btn btn-secondary py-2" onClick={() => start('detailed')}>
            Detailed quiz (55 questions, about 15 min)
          </button>
        </div>
        {!saved.onboarded && (
          <Link to="/" className="inline-block min-h-11" onClick={() => setOnboarded(true)}>
            Skip for now and go to my dashboard
          </Link>
        )}
        {count > 0 && (
          <div className="rule space-y-3 pt-4">
            <p className="text-muted">Saved answers: {count}. You continue from where you stopped.</p>
            <button type="button" className="btn btn-secondary" onClick={() => setQuiz({ index: 0, answers: {} })}>
              Clear answers
            </button>
          </div>
        )}
      </section>
    );
  }

  const last = index >= list.length - 1;
  return (
    <form
      className="max-w-2xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (answer === undefined) return;
        if (last) finish();
        else setQuiz({ index: index + 1 });
      }}
    >
      <div>
        <p className="eyebrow">
          Question {index + 1} of {list.length}
        </p>
        <progress className="mt-2 block h-1.5 w-full" value={index + 1} max={list.length} aria-label="Quiz progress" />
      </div>
      <h2 ref={heading} tabIndex={-1} id="question">
        {question.text}
      </h2>
      <div role="radiogroup" aria-labelledby="question" className="space-y-2">
        {CHOICES.map(([value, label]) => (
          <label
            key={label}
            className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-sm border px-4 py-2 has-checked:border-navy has-checked:bg-beige ${
              value === 'not-sure' ? 'mt-5 border-dashed border-navy/60' : 'border-navy/25'
            }`}
          >
            <input
              type="radio"
              name={question.id}
              className="size-4 accent-navy"
              checked={answer === value}
              onChange={() => setQuiz({ answers: { ...answers, [question.id]: value } })}
            />
            {label}
          </label>
        ))}
      </div>
      <div className="flex justify-between">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => (index === 0 ? setStarted(false) : setQuiz({ index: index - 1 }))}
        >
          <ArrowLeft size={18} aria-hidden /> Back
        </button>
        <button type="submit" className="btn btn-primary disabled:opacity-40" disabled={answer === undefined}>
          {last ? 'See results' : 'Next'} <ArrowRight size={18} aria-hidden />
        </button>
      </div>
    </form>
  );
}