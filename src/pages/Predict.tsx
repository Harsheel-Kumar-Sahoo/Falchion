import { Check, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import RankFields from '../components/RankFields';
import { FINAL_ROUND } from '../config/prediction';
import extraBranches from '../data/programme_branches_extra.json';
import infoData from '../data/institute_info.json';
import stateData from '../data/institute_states.json';
import { choiceId } from '../lib/preferences';
import { useBranchData } from '../lib/branchData';
import { dimensionIds, programmes, questions } from '../lib/catalog';
import { predict, type Cutoffs, type Option, type Profile } from '../lib/predict';
import { CRITERIA, hasData, LOCATIONS, rankOptions, typeOf, type InstituteInfo } from '../lib/ranking';
import { questionsFor, scoreQuiz } from '../lib/scoring';
import { useSaved } from '../lib/storage';

const files = import.meta.glob<Cutoffs>('../data/cutoffs.json', { import: 'default' });
const STATES_BY_INSTITUTE = stateData as Record<string, string[]>;
const branchOf = new Map<string, string>([
  ...Object.entries(extraBranches as Record<string, string>),
  ...programmes.map((p): [string, string] => [p.officialName.replace(/\s+/g, ' '), p.branchId]),
]);
const PAGE = 30;
const INFO = infoData as Record<string, InstituteInfo>;

export default function Predict() {
  const { saved, setProfile, setChoices } = useSaved();
  const { loading, scores, name } = useBranchData();
  const [data, setData] = useState<Cutoffs | null>();
  const [submitted, setSubmitted] = useState(() => Boolean(saved.profile.homeState && saved.profile.main.common));
  const [onlyMine, setOnlyMine] = useState(saved.ranking[0] === 'interest');
  const [limit, setLimit] = useState(PAGE);
  const profile = saved.profile;

  useEffect(() => {
    const load = files['../data/cutoffs.json'];
    if (load) load().then(setData, () => setData(null));
    else setData(null);
  }, []);

  if (loading || data === undefined) return <p role="status">Loading…</p>;

  const quiz = scoreQuiz(questionsFor(questions, saved.quiz.mode), saved.quiz.answers, dimensionIds, scores);
  const mine = quiz.top.map((r) => r.branchId);

  const update = (next: Profile) => {
    setProfile(next);
    setSubmitted(false);
  };

  const result = submitted && data ? predict(data, profile, STATES_BY_INSTITUTE) : null;
  const branch = (o: Option) => branchOf.get(o.programme) ?? '';
  const eligible = result?.options.filter((o) => !onlyMine || !mine.length || mine.includes(branch(o)));
  const shown = eligible && rankOptions(eligible.map((o) => ({ ...o, branchId: branch(o) })), saved.ranking, mine, INFO, saved);
  const used = saved.ranking.filter((c) => hasData(c, INFO, mine, saved));
  const unused = saved.ranking.filter((c) => !hasData(c, INFO, mine, saved));

  // Latest year and round in the data, to warn if later rounds are missing
  const latestYear = Math.max(...(data?.rows.map((r) => r[6]) ?? [0]));
  const latestRound = data?.rows.reduce((max, r) => (r[6] === latestYear && r[7] > max ? r[7] : max), 0) ?? 0;
  const early = latestRound < (FINAL_ROUND[latestYear] ?? 0);

  const inList = new Set(saved.choices.map((c) => c.id));
  const toggle = (o: Option) => {
    const id = choiceId(o);
    const { institute, programme, counselling, band, median, seat, quota } = o;
    setChoices(
      inList.has(id)
        ? saved.choices.filter((c) => c.id !== id)
        : [...saved.choices, { id, institute, programme, counselling, band, median, seat, quota, branchId: branchOf.get(programme) ?? '' }],
    );
  };

  const listFor = (counselling: Option['counselling']) => {
    const all = shown?.filter((o) => o.counselling === counselling) ?? [];
    if (!all.length) return null;
    return (
      <div>
        <h2>{counselling} options ({all.length})</h2>
        <ol>
          {all.slice(0, limit).map((o) => {
            const branch = branchOf.get(o.programme);
            return (
              <li key={`${o.institute}${o.programme}`} className="rule space-y-1 py-4">
                <span className="tag">{o.band}</span>
                <h3>{o.institute}</h3>
                <p>{o.programme}</p>
                <p className="text-sm text-muted">
                  {typeOf(o.institute)} · {LOCATIONS[o.institute] ?? 'State not available'} ·{' '}
                  {INFO[o.institute]?.ranking
                    ? `NIRF ${INFO[o.institute].ranking!.year} engineering rank ${INFO[o.institute].ranking!.nirfRank}`
                    : 'Not in NIRF 2025 top 100'}
                </p>
                <p className="text-sm">
                  {branch && mine.includes(branch)
                    ? `${name(branch)} is number ${mine.indexOf(branch) + 1} in your quiz results. `
                    : 'Not one of your quiz branches. '}
                  Your rank {o.rank} against a median closing rank of {o.median} ({o.seat}, {o.quota} quota, {o.gender}).
                </p>
                <p className="text-sm">
                  Placement, median salary:{' '}
                  {INFO[o.institute]?.placement
                    ? `₹${INFO[o.institute].placement!.medianSalaryInr.toLocaleString('en-IN')} (${INFO[o.institute].placement!.source}, ${INFO[o.institute].placement!.year})`
                    : 'Not available'}
                </p>
                <p className="text-sm text-muted">
                  Closing rank by year: {o.years.map((y) => `${y.year} (round ${y.round}): ${y.closing}`).join(' · ')}
                </p>
                <button
                  type="button"
                  aria-pressed={inList.has(choiceId(o))}
                  aria-label={`${inList.has(choiceId(o)) ? 'Remove from' : 'Add to'} my list: ${o.institute}, ${o.programme}`}
                  className={`btn ${inList.has(choiceId(o)) ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => toggle(o)}
                >
                  {inList.has(choiceId(o)) ? <Check size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
                  {inList.has(choiceId(o)) ? 'In my list' : 'Add to my list'}
                </button>
              </li>
            );
          })}
        </ol>
        {all.length > limit && (
          <button type="button" className="btn btn-secondary" onClick={() => setLimit(limit + PAGE)}>Show more</button>
        )}
      </div>
    );
  };

  return (
    <section className="max-w-3xl space-y-6">
      <h1>Your institutes and branches</h1>
      {!data ? (
        <p className="card border-dashed">
          Cutoff data has not been added yet, so no colleges can be listed. See README.md for how to add it.
        </p>
      ) : (
        <>
          {data.sample && (
            <p role="alert" className="card font-semibold">SAMPLE data. These colleges and ranks are made up.</p>
          )}
          <details className="card" open={!submitted}>
            <summary className="min-h-11 cursor-pointer font-semibold">My JEE details</summary>
            <form
              className="mt-3 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
                setLimit(PAGE);
              }}
            >
              <RankFields profile={profile} onChange={update} />
              <button type="submit" className="btn btn-primary">Show colleges</button>
            </form>
          </details>
        </>
      )}

      {saved.choices.length > 0 && (
        <Link to="/preferences" className="btn btn-primary">
          Open my preference list ({saved.choices.length})
        </Link>
      )}

      {result && (
        <>
          <div className="space-y-2">
            <p>
              <strong>Ordered by:</strong> {used.map((c) => CRITERIA[c].title).join(', then ')}.
            </p>
            {unused.length > 0 && (
              <p className="text-sm text-muted">
                Not counted yet: {unused.map((c) => CRITERIA[c].title).join(', ')}.
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <Link to="/priorities" className="btn btn-secondary">Change priorities</Link>
              {!mine.length && <Link to="/quiz" className="btn btn-secondary">Take the quiz</Link>}
            </div>
          </div>
          <p className="border-l-2 border-gold pl-4">
            Based on closing ranks up to {latestYear} round {latestRound}. Past cutoffs do not guarantee admission.
          </p>
          {early && (
            <p role="alert" className="card">
              {latestYear} had {FINAL_ROUND[latestYear]} rounds and this data stops at round {latestRound}. Closing ranks
              often move in later rounds, so some colleges may be missing or look harder to get than they were.
            </p>
          )}
          {mine.length > 0 && (
            <label className="flex min-h-11 items-center gap-3">
              <input type="checkbox" className="size-4" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} />
              Show only my quiz branches
            </label>
          )}
          {result.unknownState > 0 && (
            <p>{result.unknownState} institutes have home-state seats that are not shown, because their home state is not filled in.</p>
          )}
          {shown?.length === 0 && <p>No options found within these ranks. Try unticking the quiz-branch filter.</p>}
          {listFor('JoSAA')}
          {listFor('CSAB')}
        </>
      )}
    </section>
  );
}