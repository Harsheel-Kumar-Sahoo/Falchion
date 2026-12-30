/** First-timers see the fields we cover. Once the quiz is done, this becomes the dashboard. */
import { ArrowRight, Bookmark, Briefcase, Compass, ListOrdered, Palette, Scale, School, Wrench, Zap } from 'lucide-react';
import { Link } from 'react-router';
import { questions } from '../lib/catalog';
import { hasFinishedQuiz, questionsFor } from '../lib/scoring';
import { useSaved } from '../lib/storage';

const FIELDS = [
  { name: 'Engineering', exams: 'JEE Main · JEE Advanced', icon: Wrench, colour: 'bg-lime', live: true },
  { name: 'Law', exams: 'CLAT · AILET', icon: Scale, colour: 'bg-lilac', live: false },
  { name: 'Management', exams: 'CAT · XAT · CMAT', icon: Briefcase, colour: 'bg-sky', live: false },
  { name: 'Design', exams: 'UCEED · CEED · NID DAT', icon: Palette, colour: 'bg-coral', live: false },
];

function Fields() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {FIELDS.map(({ name, exams, icon: Icon, colour, live }) => (
        <li key={name} className={`card ${colour} text-ink`}>
          <Icon size={28} aria-hidden />
          <h3 className="mt-2 text-2xl">{name}</h3>
          <p className="text-sm font-semibold">{exams}</p>
          {live ? (
            <Link to="/quiz" className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold">
              Let’s go <ArrowRight size={18} aria-hidden />
            </Link>
          ) : (
            <p className="mt-3 flex min-h-11 items-center font-semibold">Dropping soon</p>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  const { saved } = useSaved();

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
    { to: '/explore', icon: Compass, colour: 'bg-coral', title: 'Explore', text: 'Browse branches and programmes.' },
    { to: '/compare', icon: Scale, colour: 'bg-lime', title: 'Compare', text: 'Put two branches side by side.' },
  ];

  return (
    <section className="space-y-6">
      <h1>Welcome back.</h1>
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
      <h2 className="pt-4">Other fields</h2>
      <Fields />
    </section>
  );
}