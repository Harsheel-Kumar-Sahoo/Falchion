import { LogOut, Settings as SettingsIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { chosenCounsellings } from '../data/counselling';
import { useSaved } from '../lib/storage';
import { streamName } from '../lib/streams';

export default function Profile() {
  const { saved, signOut } = useSaved();
  const navigate = useNavigate();
  const stats = [
    ['Stream', streamName(saved.stream)],
    ['Counsellings', chosenCounsellings(saved).map((c) => c.name).join(', ') || 'Not selected'],
    ['Category', `${saved.profile.category}${saved.profile.pwd ? ', PwD' : ''}`],
    ['Gender', saved.profile.female ? 'Female' : 'Male or other'],
    ['Home state', saved.profile.homeState || 'Not added'],
    ['My list', `${saved.stream === 'engineering' ? saved.choices.length : saved.colleges.length} saved`],
    ['Shortlist', `${saved.stream === 'engineering' ? saved.branches.length + saved.programmes.length : saved.liked.length} saved`],
  ];

  return (
    <section className="max-w-2xl space-y-6">
      <h1>Profile</h1>
      <div className="card flex items-center gap-4">
        <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-full bg-lilac font-serif text-3xl font-extrabold text-ink">
          {saved.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <h2 className="break-words">{saved.name}</h2>
          <span className="tag">{streamName(saved.stream)}</span>
        </div>
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        {stats.map(([term, value]) => (
          <div key={term} className="stat">
            <dt className="text-sm text-muted">{term}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-3">
        <Link to="/settings" className="btn btn-secondary">
          <SettingsIcon size={18} aria-hidden /> Edit in Settings
        </Link>
        <button
          type="button"
          className="btn btn-secondary text-error"
          onClick={() => {
            navigate('/');
            signOut();
          }}
        >
          <LogOut size={18} aria-hidden /> Sign out
        </button>
      </div>
    </section>
  );
}