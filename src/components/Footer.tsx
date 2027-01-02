import { ExternalLink } from 'lucide-react';
import { Link } from 'react-router';
import { chosenCounsellings } from '../data/counselling';
import { useSaved } from '../lib/storage';

const COLUMNS: { title: string; links: [string, string][] }[] = [
  { title: 'Product', links: [['Interest quiz', '/quiz'], ['Explore', '/explore'], ['My list', '/preferences'], ['Counselling', '/counselling']] },
  { title: 'Company', links: [['About us', '/about']] },
  { title: 'Account', links: [['Profile', '/profile'], ['Settings', '/settings']] },
];

export default function Footer() {
  const { saved } = useSaved();
  const portals = chosenCounsellings(saved).map((c): [string, string] => [c.name, c.url]);
  const columns = [...COLUMNS, { title: 'Official portals', links: portals }];
  return (
    <footer className="rule mt-16 space-y-8 py-8 text-sm text-muted">
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
        <div className="col-span-2 sm:col-span-4 lg:col-span-1">
          <p className="font-serif text-2xl font-extrabold text-navy">Falchion</p>
          <p className="mt-1 max-w-xs">Find the branch that matches what you enjoy.</p>
        </div>
        {columns.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2 className="mb-1 font-sans text-sm! font-semibold text-navy">{title}</h2>
            <ul>
              {links.map(([label, href]) => (
                <li key={href}>
                  {href.startsWith('http') ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1 no-underline hover:underline">
                      {label} <ExternalLink size={12} aria-hidden />
                    </a>
                  ) : (
                    <Link to={href} className="inline-flex min-h-9 items-center no-underline hover:underline">
                      {label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="rule space-y-2 pt-6">
        <p>
          <strong>About the data:</strong> branch scores are marked as judgement-based, pending a full review of syllabi
          from several institutes. Some programme names and institute types are incomplete in the source list. The quiz
          is an exploration guide, not a validated psychometric test.
        </p>
        <p>Check every detail on the official portals. Falchion is not affiliated with any counselling authority.</p>
        <p>No password and no tracking. Your profile, answers, rank details and shortlist stay in this browser.</p>
      </div>
      <p className="rule pt-6">© {new Date().getFullYear()} Falchion. All rights reserved.</p>
    </footer>
  );
}