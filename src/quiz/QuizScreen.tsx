import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { en } from '../i18n/en';
import type { AnswerValue, QuizQuestion } from './scoring';

interface Props {
  question: QuizQuestion;
  number: number;
  total: number;
  answer: AnswerValue;
  onAnswer: (value: number | string) => void;
  onBack: () => void;
  onNext: () => void;
}

/** Likert answers are saved as 1 to 5, everything else as its text. */
function choices(q: QuizQuestion) {
  return q.options.map((option, i) => {
    const label = typeof option === 'string' ? option : option.label;
    const value = q.type === 'likert_5' && label !== 'Not sure' ? i + 1 : label;
    return { label, value };
  });
}

export default function QuizScreen({ question, number, total, answer, onAnswer, onBack, onNext }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);

  // Move focus to each new question so screen readers announce it
  useEffect(() => {
    heading.current?.focus();
  }, [question.questionId]);

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (answer !== undefined) onNext();
      }}
    >
      <div>
        <p className="eyebrow">{en.quiz.progress(number, total)}</p>
        <progress className="mt-2 block h-1.5 w-full" value={number} max={total} aria-label={en.quiz.progress(number, total)} />
      </div>

      <h2 ref={heading} tabIndex={-1} id="question" className="sm:min-h-16">
        {question.text}
      </h2>

      <div role="radiogroup" aria-labelledby="question" className="space-y-2">
        {choices(question).map(({ label, value }) => (
          <label
            key={label}
            className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-sm border px-4 py-2 has-checked:border-navy has-checked:bg-beige ${
              label === 'Not sure' ? 'mt-5 border-dashed border-navy/60' : 'border-navy/25'
            }`}
          >
            <input
              type="radio"
              name={question.questionId}
              className="size-4 shrink-0 accent-navy"
              checked={answer === value}
              onChange={() => onAnswer(value)}
            />
            {label}
          </label>
        ))}
      </div>

      <div className="flex justify-between gap-3">
        <button type="button" onClick={onBack} className="btn btn-secondary">
          <ArrowLeft size={18} aria-hidden />
          {en.quiz.back}
        </button>
        <button type="submit" disabled={answer === undefined} className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-40">
          {number === total ? en.quiz.finish : en.quiz.next}
          <ArrowRight size={18} aria-hidden />
        </button>
      </div>
    </form>
  );
}