/** First-timers see the fields we cover. Once the quiz is done, this becomes the dashboard. */
import { ArrowRight, Bookmark, Compass, Landmark, ListOrdered, School, Zap } from 'lucide-react';
import { Link } from 'react-router';
import { questions } from '../lib/catalog';
import { hasFinishedQuiz, questionsFor } from '../lib/scoring';
import { findCounselling } from '../data/counselling';
import { useSaved } from '../lib/storage';
import { isLive, STREAMS, streamName } from '../lib/streams';

function Fields() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {STREAMS.map(({ name, exams, icon: Icon, colour, live }) => (
        <li key={name} className={`card ${colour} text-ink`}>
          <Icon size={28} aria-hidden />
          <h3 className="mt-2 text-2xl">{name}</h3>
          <p className="text-sm font-semibold">{exams}</p>
          {live ? (
            <Link to="/quiz" className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold">
              Let’s go <ArrowRight size={18} aria-hidden />
            </Link>
          ) : (
            <p className="mt-3 flex min-h-11 items-center font-semibold">Coming soon</p>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  const { saved } = useSaved();

  const mine = findCounselling(saved.stream, saved.counselling);

  if (!isLive(saved.stream)) {
    return (
      <section className="space-y-4">
        <h1 className="break-words">Welcome, {saved.name}.</h1>
        <p>{streamName(saved.stream)} is still being built. Counselling links are ready.</p>
        {saved.stream === 'medical' && (
          <Link to="/medical" className="btn btn-primary">See medical colleges</Link>
        )}
        <Link to="/counselling" className="btn btn-secondary">
          {mine?.name} counselling <ArrowRight size={18} aria-hidden />
        </Link>
      </section>
    );
  }

  if (!hasFinishedQuiz(questions, saved.quiz.answers)) {
    return (
      <section className="space-y-6">
        <h1 className="max-w-xl">Figure out your thing.</h1>
        <p className="max-w-xl text-lg">
          Not sure what to pick? Same. Take a quick quiz and see what actually fits you, not what the neighbours think.
        </p>
        <p className="text-muted">No login, no OTP. Your answers stay on this device.</p>
        <Fields />
      </section>
    );
  }

  const detailedDone = questionsFor(questions, 'detailed').every((q) => saved.quiz.answers[q.id] !== undefined);
  const count = (n: number) => (n ? `${n} saved` : 'Nothing yet');
  const tiles = [
    {
      to: '/quiz', icon: Zap, colour: 'bg-lime',
      title: detailedDone ? 'Redo the quiz' : 'Go deeper',
      text: detailedDone ? 'Changed your mind? Run it again.' : 'Take the detailed quiz for a sharper match.',
    },
    { to: '/preferences', icon: ListOrdered, colour: 'bg-lilac', title: 'My list', text: count(saved.choices.length) },
    { to: '/shortlist', icon: Bookmark, colour: 'bg-sky', title: 'Shortlist', text: count(saved.branches.length + saved.programmes.length) },
    { to: '/explore', icon: Compass, colour: 'bg-coral', title: 'Explore', text: 'Browse and compare branches and colleges.' },
    { to: '/counselling', icon: Landmark, colour: 'bg-lime', title: 'Counselling', text: `Yours: ${mine?.name}.` },
  ];

  return (
    <section className="space-y-6">
      <h1 className="break-words">Welcome back, {saved.name}.</h1>
      <div className="flex flex-wrap gap-3">
        <Link to="/predict" className="btn btn-primary">
          <School size={18} aria-hidden /> See my colleges
        </Link>
        <Link to="/results" className="btn btn-secondary">
          My quiz results
        </Link>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {tiles.map(({ to, icon: Icon, colour, title, text }) => (
          <li key={to}>
            <Link to={to} className={`card flex h-full items-start gap-3 ${colour} text-ink no-underline`}>
              <Icon size={28} aria-hidden className="shrink-0" />
              <span>
                <strong className="block font-serif text-2xl font-extrabold leading-tight">{title}</strong>
                <span>{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="pt-4">All streams</h2>
      <Fields />
    </section>
  );
}