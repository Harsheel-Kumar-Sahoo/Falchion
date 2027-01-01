import { Link, useParams } from 'react-router';
import ReportView from '../components/ReportView';
import { Comparison, SaveButton } from '../components/ui';
import type { Branch } from '../data/schemas';
import { useBranchData } from '../lib/branchData';
import { branchIds, programmes } from '../lib/catalog';
import { PAIRS } from '../lib/pairs';

const LISTS: [keyof Branch, string][] = [
  ['whoMayEnjoy', 'Who may enjoy it'],
  ['coreSubjects', 'Core subjects'],
  ['studyTasks', 'What you do while studying'],
  ['workTasks', 'What the work involves'],
  ['workSettings', 'Where the work happens'],
  ['tolerates', 'What you need to put up with'],
  ['myths', 'Common myths'],
  ['careerPaths', 'Career paths'],
  ['higherStudy', 'Higher study'],
  ['governmentAndPSU', 'Government and PSU options'],
];

export default function BranchPage() {
  const { id = '' } = useParams();
  const { loading, find, name } = useBranchData();
  if (!branchIds.includes(id)) return <p>Branch not found. <Link to="/explore?view=branches">See all branches</Link></p>;

  const branch = find(id);
  const own = programmes.filter((p) => p.branchId === id);

  return (
    <article className="max-w-3xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <h1>{name(id)}</h1>
        <SaveButton list="branches" id={id} label={name(id)} />
      </div>

      {loading ? (
        <p role="status">Loading branch profile…</p>
      ) : branch ? (
        <>
          <p>{branch.summary || <span className="text-muted">A description has not been written yet.</span>}</p>
          {LISTS.map(([key, title]) => {
            const items = (branch[key] ?? []) as string[];
            return items.length ? (
              <section key={key}>
                <h3>{title}</h3>
                <ul className="list-disc pl-5">
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ) : null;
          })}
        </>
      ) : (
        <p className="card border-dashed">
          A description of this branch has not been added yet. The programmes below come from the JoSAA 2026 list.
        </p>
      )}

      <ReportView kind="branches" id={id} />

      {PAIRS.filter((p) => p.branchIds.includes(id)).map((card) => (
        <Comparison key={card.title} card={card} />
      ))}

      <section>
        <h2>Programmes ({own.length})</h2>
        <ul>
          {own.map((p) => (
            <li key={p.programmeId} className="rule py-3">
              {p.officialName}
              <span className="block text-sm text-muted">Institutes: {p.instituteTypes.join(', ') || 'Not listed'}</span>
              {!p.includeInPredictions && <span className="tag">Not part of rank predictions</span>}
            </li>
          ))}
        </ul>
      </section>
      <Link to={`/explore?view=compare&a=${id}`} className="btn btn-secondary">
        Compare with another branch
      </Link>
    </article>
  );
}
