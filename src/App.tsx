import { ExternalLink, Heart } from 'lucide-react';
import { useEffect } from 'react';
import { HashRouter, Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import Splash from './components/Splash';
import { ThemeToggle } from './components/ui';
import { BranchDataProvider, useBranchData } from './lib/branchData';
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
  ['/explore', 'Explore'],
  ['/quiz', 'Quiz'],
  ['/compare', 'Compare'],
  ['/shortlist', 'Shortlist'],
  ['/preferences', 'My list'],
];

function Layout() {
  const { pathname } = useLocation();
  const { problems } = useBranchData();
  const { saved } = useSaved();
  // A first-time visitor begins with their details, then the quiz, then priorities
  const firstVisit = !saved.onboarded && !['/start', '/quiz', '/priorities'].includes(pathname);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="mx-auto max-w-5xl px-5">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4">
        <Link to="/" className="font-serif text-2xl font-semibold no-underline">
          Qunivo
        </Link>
        <nav aria-label="Main" className="order-3 flex w-full flex-wrap gap-x-5 sm:order-none sm:w-auto">
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} className="py-2 no-underline aria-[current=page]:font-semibold aria-[current=page]:underline">
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </header>

      <main className="rule min-h-[60vh] pt-8">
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