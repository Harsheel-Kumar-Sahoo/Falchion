import { Bookmark, Compass, ExternalLink, Heart, House, ListOrdered, Scale, Zap } from 'lucide-react';
import { useEffect } from 'react';
import { HashRouter, Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import Splash from './components/Splash';
import { ThemeToggle } from './components/ui';
import { BranchDataProvider, useBranchData } from './lib/branchData';
import { questions } from './lib/catalog';
import { hasFinishedQuiz } from './lib/scoring';
import { SavedProvider, useSaved } from './lib/storage';
import BranchPage from './pages/BranchPage';
import Compare from './pages/Compare';
import Explore from './pages/Explore';
import Home from './pages/Home';
import Predict from './pages/Predict';
import Preferences from './pages/Preferences';
import Priorities from './pages/Priorities';
import Quiz from './pages/Quiz';
import Results from './pages/Results';
import Shortlist from './pages/Shortlist';
import Start from './pages/Start';

const NAV = [
  { to: '/', label: 'Home', icon: House },
  { to: '/quiz', label: 'Quiz', icon: Zap },
  { to: '/preferences', label: 'My list', icon: ListOrdered },
  { to: '/shortlist', label: 'Shortlist', icon: Bookmark },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/compare', label: 'Compare', icon: Scale },
];

/** A sidebar on wide screens, a bottom bar on phones. */
function Sidebar() {
  return (
    <aside className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-navy bg-surface md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:border-r-2 md:border-t-0 md:p-4">
      <Link to="/" className="mb-6 hidden font-serif text-3xl font-extrabold no-underline md:block">
        Qunivo
      </Link>
      <nav aria-label="Main">
        <ul className="grid grid-cols-6 md:block md:space-y-2">
          {NAV.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-semibold md:text-sm no-underline aria-[current=page]:bg-lime aria-[current=page]:text-ink md:min-h-11 md:flex-row md:justify-start md:gap-3 md:rounded-full md:px-4"
              >
                <Icon size={20} aria-hidden />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

function Layout() {
  const { pathname } = useLocation();
  const { problems } = useBranchData();
  const { saved } = useSaved();
  // A first-time visitor begins with their details, then the quiz, then priorities
  const firstVisit =
    !saved.onboarded && !hasFinishedQuiz(questions, saved.quiz.answers) && !['/start', '/quiz', '/priorities'].includes(pathname);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="md:flex">
      <Sidebar />
      <div className="mx-auto w-full min-w-0 max-w-4xl px-5 pb-24 md:pb-6">
      <header className="flex items-center gap-4 py-4">
        <Link to="/" className="font-serif text-3xl font-extrabold no-underline md:hidden">
          Qunivo
        </Link>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </header>

      <main className="min-h-[60vh] pt-2">
        {problems.map((p) => (
          <p key={p} role="alert" className="card mb-4 text-error">
            {p}
          </p>
        ))}
        {firstVisit && <Navigate to="/start" replace />}
        <Routes>
          <Route path="/start" element={<Start />} />
          <Route path="/priorities" element={<Priorities />} />
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/branches/:id" element={<BranchPage />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/results" element={<Results />} />
          <Route path="/predict" element={<Predict />} />
          <Route path="/preferences" element={<Preferences />} />
          <Route path="/shortlist" element={<Shortlist />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>

      <footer className="rule mt-16 space-y-2 py-6 text-sm text-muted">
        <p>
          <strong>About the data:</strong> branch scores are marked as judgement-based, pending a full review of syllabi
          from several institutes. Some programme names and institute types are incomplete in the source list. The quiz
          is an exploration guide, not a validated psychometric test.
        </p>
        <p>
          Check every detail on the official portals. Qunivo is not affiliated with JoSAA or CSAB.
        </p>
        <p className="flex flex-wrap gap-5">
          {[
            ['JoSAA portal', 'https://josaa.nic.in/'],
            ['CSAB portal', 'https://csab.nic.in/'],
          ].map(([label, href]) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">
              {label} <ExternalLink size={14} aria-hidden />
            </a>
          ))}
        </p>
        <p>
          No login and no tracking. Your answers, rank details and shortlist stay in this browser.
        </p>
        <p>
          Made with <Heart size={14} fill="currentColor" className="inline text-error" role="img" aria-label="love" /> by{' '}
          <a href="https://harsheel.vercel.app/" target="_blank" rel="noopener noreferrer">
            Harsheel Kumar Sahoo
          </a>
        </p>
      </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Splash />
      <BranchDataProvider>
        <SavedProvider>
          <Layout />
        </SavedProvider>
      </BranchDataProvider>
    </HashRouter>
  );
}