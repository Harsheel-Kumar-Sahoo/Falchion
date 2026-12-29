import { Link } from 'react-router';
import { SaveButton } from '../components/ui';
import { useBranchData } from '../lib/branchData';
import { programmes } from '../lib/catalog';
import { useSaved } from '../lib/storage';

export default function Shortlist() {
  const { saved, clear } = useSaved();
  const { name } = useBranchData();
  const list = programmes.filter((p) => saved.programmes.includes(p.programmeId));

  return (
    <section className="max-w-3xl space-y-6">
      <h1>Your shortlist</h1>
      {saved.branches.length + list.length === 0 && (
        <p>
          Nothing saved yet. <Link to="/explore">Explore programmes and branches</Link>.
        </p>
      )}
      {saved.branches.length > 0 && (
        <div>
          <h2>Branches</h2>
          <ul>
            {saved.branches.map((id) => (
              <li key={id} className="rule flex items-center justify-between gap-3 py-3">
                <Link to={`/branches/${id}`}>{name(id)}</Link>
                <SaveButton list="branches" id={id} label={name(id)} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {list.length > 0 && (
        <div>
          <h2>Programmes</h2>
          <ul>
            {list.map((p) => (
              <li key={p.programmeId} className="rule flex items-center justify-between gap-3 py-3">
                {p.officialName}
                <SaveButton list="programmes" id={p.programmeId} label={p.officialName} />
              </li>
            ))}
          </ul>
        </div>
      )}
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => window.confirm('Delete your quiz answers, rank details, preference list and shortlist from this browser?') && clear()}
      >
        Delete my data
      </button>
    </section>
  );
}