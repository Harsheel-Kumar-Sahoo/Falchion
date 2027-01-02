/** Short placeholder quiz for streams other than engineering. */
import { Link } from 'react-router';
import { sampleQuiz } from '../data/sample_quizzes';
import { level, rankAreas } from '../lib/sample';
import type { Answer } from '../lib/scoring';
import { useSaved } from '../lib/storage';
import { streamName } from '../lib/streams';

const CHOICES: [Answer, string][] = [
  [1, 'No way'],
  [2, 'Not really'],
  [3, 'Neutral'],
  [4, 'Yes'],
  [5, 'Love it'],
  ['not-sure', 'Not sure'],
];

export default function SampleQuiz() {
  const { saved, setSample, setOnboarded } = useSaved();
  const quiz = sampleQuiz(saved.stream);
  if (!quiz) return null;
  const answers = saved.sample;
  const index = quiz.questions.findIndex((q) => answers[q.id] === undefined);
  const question = quiz.questions[index];

  return (
    <section className="max-w-2xl space-y-5">
      {!saved.onboarded && <p className="eyebrow">Step 3 of 3</p>}
      <h1>{streamName(saved.stream)} interest quiz</h1>
      <p role="alert" className="card font-semibold">
        SAMPLE quiz. These questions are placeholders and have not been reviewed, so treat the result as a demo.
      </p>

      {question ? (
        <>
          <p className="eyebrow">Question {index + 1} of {quiz.questions.length}</p>
          <h2>{question.text}</h2>
          <div className="flex flex-wrap gap-3">
            {CHOICES.map(([value, label]) => (
              <button key={label} type="button" className="btn btn-secondary" onClick={() => setSample({ ...answers, [question.id]: value })}>
                {label}
              </button>
            ))}
          </div>
          {!saved.onboarded && (
            <Link to="/" className="inline-block min-h-11" onClick={() => setOnboarded(true)}>
              Skip for now
            </Link>
          )}
        </>
      ) : (
        <>
          <h2>Your sample result</h2>
          <ol>
            {rankAreas(quiz, answers).map((r) => (
              <li key={r.area} className="rule flex justify-between gap-3 py-3">
                <strong>{r.area}</strong>
                <span>{r.score ? level(r.score) : 'Not rated'}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-3">
            <Link to="/" className="btn btn-primary" onClick={() => setOnboarded(true)}>
              Go to dashboard
            </Link>
            <button type="button" className="btn btn-secondary" onClick={() => setSample({})}>
              Start over
            </button>
          </div>
        </>
      )}
    </section>
  );
}
