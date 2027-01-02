/** The dashboard. Anyone with a profile lands here. */
import { Bookmark, Compass, Landmark, ListOrdered, School, Zap } from 'lucide-react';
import { Link } from 'react-router';
import { chosenCounsellings } from '../data/counselling';
import { sampleQuiz } from '../data/sample_quizzes';
import { questions } from '../lib/catalog';
import { hasFinishedQuiz } from '../lib/scoring';
import { useSaved } from '../lib/storage';
import { streamName } from '../lib/streams';

export default function Home() {
  const { saved } = useSaved();
  const engineering = saved.stream === 'engineering';
  const sample = sampleQuiz(saved.stream);
  const done = engineering
    ? hasFinishedQuiz(questions, saved.quiz.answers)
    : Boolean(sample?.questions.every((q) => saved.sample[q.id] !== undefined));
  const count = (n: number) => (n ? `${n} saved` : 'Nothing yet');
  const mine = chosenCounsellings(saved);

  const tiles = [
    { to: '/quiz', icon: Zap, colour: 'bg-lime', title: 'Quiz', text: done ? 'Done. Retake it or see your result.' : 'Find what fits your interests.' },
    { to: '/predict', icon: School, colour: 'bg-coral', title: 'See my colleges', text: 'The colleges you could get with your scores.' },
    { to: '/preferences', icon: ListOrdered, colour: 'bg-lilac', title: 'My list', text: count(engineering ? saved.choices.length : saved.colleges.length) },
    { to: '/shortlist', icon: Bookmark, colour: 'bg-sky', title: 'Shortlist', text: count(engineering ? saved.branches.length + saved.programmes.length : saved.liked.length) },
    { to: '/explore', icon: Compass, colour: 'bg-beige text-navy!', title: 'Explore', text: `All ${streamName(saved.stream).toLowerCase()} courses and colleges.` },
    { to: '/counselling', icon: Landmark, colour: 'bg-lime', title: 'Counselling', text: `Help for ${mine.map((c) => c.name).join(', ')}.` },
  ];

  return (
    <section className="space-y-6">
      <h1 className="break-words">Hi, {saved.name}.</h1>
      <p className="flex flex-wrap gap-2">
        <span className="tag">{streamName(saved.stream)}</span>
        {mine.map((c) => (
          <span key={c.id} className="tag">{c.name}</span>
        ))}
      </p>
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
    </section>
  );
}
