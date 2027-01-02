import { Bookmark, Compass, House, Landmark, ListOrdered, Settings as SettingsIcon, UserRound, Zap } from 'lucide-react';
import { useEffect } from 'react';
import { HashRouter, Link, Navigate, NavLink, Route, Routes, useLocation, useSearchParams } from 'react-router';
import Footer from './components/Footer';
import Splash from './components/Splash';
import { ThemeToggle } from './components/ui';
import { BranchDataProvider, useBranchData } from './lib/branchData';
import { pageTitle } from './lib/pageTitle';
import { SavedProvider, useSaved } from './lib/storage';
import About from './pages/About';
import BranchPage from './pages/BranchPage';
import Counselling from './pages/Counselling';
import CounsellingDetail from './pages/CounsellingDetail';
import Explore from './pages/Explore';
import Home from './pages/Home';
import SampleQuiz from './pages/SampleQuiz';
import StreamColleges from './pages/StreamColleges';
import Predict from './pages/Predict';
import Preferences from './pages/Preferences';
import Priorities from './pages/Priorities';
import Profile from './pages/Profile';
import Quiz from './pages/Quiz';
import Results from './pages/Results';
import Settings from './pages/Settings';
import Shortlist from './pages/Shortlist';
import Welcome from './pages/Welcome';
import InstitutePage from './pages/InstitutePage';

const NAV = [
  { to: '/', label: 'Home', icon: House },
  { to: '/quiz', label: 'Quiz', icon: Zap },
  { to: '/preferences', label: 'My list', icon: ListOrdered },
  { to: '/shortlist', label: 'Shortlist', icon: Bookmark },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/counselling', label: 'Counselling', icon: Landmark },
];

/** Compare now lives inside Explore. Old links and bookmarks still work. */
function CompareMoved() {
  const [params] = useSearchParams();
  const next = new URLSearchParams(params);
  next.set('view', 'compare');
  return <Navigate to={`/explore?${next}`} replace />;
}

/** A sidebar on wide screens, a bottom bar on phones. */
function Sidebar() {
  return (
    <aside className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-navy bg-surface md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:border-r-2 md:border-t-0 md:p-4">
      <Link to="/" className="mb-6 hidden font-serif text-3xl font-extrabold no-underline md:block">
        Falchion
      </Link>
      <nav aria-label="Main">
        <ul className="grid grid-cols-6 md:block md:space-y-2">
          {NAV.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className="flex min-h-14 flex-col items-center justify-center gap-1 text-[0.68rem] font-semibold md:text-sm no-underline aria-[current=page]:bg-lime aria-[current=page]:text-ink md:min-h-11 md:flex-row md:justify-start md:gap-3 md:rounded-full md:px-4"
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
  const { pathname, search } = useLocation();
  const { problems, name } = useBranchData();
  const { saved } = useSaved();
  const engineering = saved.stream === 'engineering';
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const welcome = !saved.name || !saved.stream || !saved.counsellings.length || saved.signedOut;
  // Institute pages set their own title once the institute is loaded
  const title = welcome ? 'Welcome | Falchion' : pathname.startsWith('/institutes/') ? '' : pageTitle(pathname, search, name);
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);

  if (welcome) return <Welcome />;

  return (
    <div className="md:flex">
      <Sidebar />
      <div className="mx-auto w-full min-w-0 max-w-4xl px-5 pb-24 md:pb-6">
      <header className="flex items-center gap-4 py-4">
        <Link to="/" className="font-serif text-3xl font-extrabold no-underline md:hidden">
          Falchion
        </Link>
        <div className="ml-auto flex items-center gap-3">
          <ThemeToggle />
          <Link to="/settings" aria-label="Settings" title="Settings" className="btn btn-secondary w-11 justify-center px-0">
            <SettingsIcon size={20} aria-hidden />
          </Link>
          <Link to="/profile" aria-label="Profile" title="Profile" className="btn btn-secondary w-11 justify-center px-0">
            <UserRound size={20} aria-hidden />
          </Link>
        </div>
      </header>

      <main className="min-h-[60vh] pt-2">
        {problems.map((p) => (
          <p key={p} role="alert" className="card mb-4 text-error">
            {p}
          </p>
        ))}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/counselling" element={<Counselling />} />
          <Route path="/counselling/:id" element={<CounsellingDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/about" element={<About />} />
          {engineering ? (
            <>
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/results" element={<Results />} />
              <Route path="/predict" element={<Predict />} />
              <Route path="/preferences" element={<Preferences />} />
              <Route path="/shortlist" element={<Shortlist />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/priorities" element={<Priorities />} />
              <Route path="/institutes/:id" element={<InstitutePage />} />
              <Route path="/branches/:id" element={<BranchPage />} />
              <Route path="/compare" element={<CompareMoved />} />
            </>
          ) : (
            <>
              <Route path="/quiz" element={<SampleQuiz />} />
              <Route path="/predict" element={<StreamColleges view="mine" />} />
              <Route path="/preferences" element={<StreamColleges view="list" />} />
              <Route path="/shortlist" element={<StreamColleges view="shortlist" />} />
              <Route path="/explore" element={<StreamColleges view="explore" />} />
            </>
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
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