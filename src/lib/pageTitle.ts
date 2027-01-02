const PAGES: Record<string, string> = {
  '': 'Home', quiz: 'Quiz', results: 'Quiz results', predict: 'My colleges', preferences: 'My list',
  shortlist: 'Shortlist', explore: 'Explore', priorities: 'Priorities', counselling: 'Counselling',
  profile: 'Profile', settings: 'Settings', about: 'About',
};
const VIEWS: Record<string, string> = { branches: 'Explore branches', institutions: 'Explore institutions', compare: 'Compare branches' };

export function pageTitle(pathname: string, search: string, branchName: (id: string) => string) {
  const [, page = '', id] = pathname.split('/');
  const view = new URLSearchParams(search).get('view') ?? '';
  const title =
    page === 'branches' && id ? branchName(id)
    : page === 'explore' && VIEWS[view] ? VIEWS[view]
    : page === 'counselling' && id ? `${id === 'josaa' ? 'JoSAA' : id.toUpperCase()} counselling`
    : (PAGES[page] ?? 'Home');
  return `${title} | Falchion`;
}
