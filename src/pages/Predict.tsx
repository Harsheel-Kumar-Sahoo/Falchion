import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import FactorSelect from '../components/FactorSelect';
import OptionCard from '../components/OptionCard';
import { PersonalFields, ScoreFields } from '../components/ProfileFields';
import RoundPicker, { type Round } from '../components/RoundPicker';
import OptionFilters, { NO_FILTERS } from '../components/OptionFilters';
import { BANDS, FINAL_ROUND } from '../config/prediction';
import { chosenCounsellings } from '../data/counselling';
import extraBranches from '../data/programme_branches_extra.json';
import infoData from '../data/institute_info.json';
import stateData from '../data/institute_states.json';
import { choiceId } from '../lib/preferences';
import { useBranchData } from '../lib/branchData';
import { dimensionIds, programmes, questions } from '../lib/catalog';
import { predict, type Cutoffs, type Option, type Profile } from '../lib/predict';
import { CRITERIA, hasData, INSTITUTE_TYPES, LOCATIONS, rankOptions, typeOf, type Criterion, type InstituteInfo } from '../lib/ranking';
import { hasFinishedQuiz, matchScores, noMatchReason, savedResult } from '../lib/scoring';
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
  const [only, setOnly] = useState<Criterion | ''>('');
  const [filters, setFilters] = useState(NO_FILTERS);
  const [when, setWhen] = useState<Round | null>(null); // null = latest ranks
  const [picking, setPicking] = useState(false);
  const profile = saved.profile;

  useEffect(() => {
    const load = files['../data/cutoffs.json'];
    if (load) load().then(setData, () => setData(null));
    else setData(null);
  }, []);

  if (loading || data === undefined) return <p role="status">Loading…</p>;

  const picked = chosenCounsellings(saved);
  const has = (id: string) => picked.some((c) => c.id === id);
  if (!has('josaa') && !has('csab')) {
    return (
      <section className="max-w-3xl space-y-4">
        <h1>Your institutes and branches</h1>
        <p className="card">
          College lists use JoSAA and CSAB closing ranks. Closing ranks for {picked.map((c) => c.name).join(', ')} are not
          added yet.
        </p>
        <Link to="/settings" className="btn btn-primary">Change counselling</Link>
        <Link to="/counselling" className="btn btn-secondary">Open counselling</Link>
      </section>
    );
  }

  const quiz = savedResult(questions, saved.quiz.mode, saved.quiz.answers, dimensionIds, scores);
  const mine = quiz.top.map((r) => r.branchId);
  const matches = matchScores(quiz, scores);

  const update = (next: Profile) => {
    setProfile(next);
    setSubmitted(false);
  };

  const inRound = (r: Cutoffs['rows'][number]) =>
    !when || (r[5] === when.counselling && r[6] === when.year && r[7] === when.round);
  const result =
    submitted && data ? predict(when ? { ...data, rows: data.rows.filter(inRound) } : data, profile, STATES_BY_INSTITUTE) : null;
  const branch = (o: Option) => branchOf.get(o.programme) ?? '';
  const order = only ? [only] : saved.ranking;
  const all = result?.options ?? [];
  const eligible = result?.options.filter(
    (o) =>
      (!onlyMine || !mine.length || mine.includes(branch(o))) &&
      (!filters.branch || branch(o) === filters.branch) &&
      (!filters.state || LOCATIONS[o.institute] === filters.state) &&
      (!filters.type || typeOf(o.institute) === filters.type) &&
      (!filters.band || o.band === filters.band),
  );
  const choicesOf = (values: string[], shown: (v: string) => string = (v) => v) =>
    [...new Set(values.filter(Boolean))].map((v): [string, string] => [v, shown(v)]).sort((a, b) => a[1].localeCompare(b[1]));
  const filterOptions = {
    branch: choicesOf(all.map(branch), name),
    state: choicesOf(all.map((o) => LOCATIONS[o.institute] ?? '')),
    type: INSTITUTE_TYPES.filter((t) => all.some((o) => typeOf(o.institute) === t)).map((t): [string, string] => [t, t]),
    band: BANDS.map((b): [string, string] => [b.id, b.id]),
  };
  const filtering = onlyMine || Object.values(filters).some(Boolean);
  const clearFilters = () => { setFilters(NO_FILTERS); setOnlyMine(false); setLimit(PAGE); };
  const quizDone = hasFinishedQuiz(questions, saved.quiz.answers);
  const shown = eligible && rankOptions(eligible.map((o) => ({ ...o, branchId: branch(o) })), order, mine, INFO, saved);
  const used = order.filter((c) => hasData(c, INFO, mine, saved));
  const unused = order.filter((c) => !hasData(c, INFO, mine, saved));

  // Latest year and round in the data, to warn if later rounds are missing
  const latestYear = Math.max(...(data?.rows.map((r) => r[6]) ?? [0]));
  const latestRound = data?.rows.reduce((max, r) => (r[6] === latestYear && r[7] > max ? r[7] : max), 0) ?? 0;
  const early = latestRound < (FINAL_ROUND[latestYear] ?? 0);

  const inList = new Set(saved.choices.map((c) => c.id));
  const toggle = (o: Option) => {
    const id = choiceId(o);
    // Save the latest rank and chance, even while an earlier round is on screen
    const current =
      when && data ? predict(data, profile, STATES_BY_INSTITUTE).options.find((x) => choiceId(x) === id) ?? o : o;
    const { institute, programme, counselling, band, median, seat, quota } = current;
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
        <ol className="mt-3 space-y-5">
          {all.slice(0, limit).map((o) => (
            <OptionCard
              key={`${o.institute}${o.programme}`}
              option={o}
              info={INFO[o.institute]}
              match={matches[branch(o)]}
              noMatch={noMatchReason(quiz.status)}
              branchName={branch(o) ? name(branch(o)) : ''}
              inList={inList.has(choiceId(o))}
              onToggle={() => toggle(o)}
            />
          ))}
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
            <summary className="min-h-11 cursor-pointer font-semibold">My details and JEE ranks</summary>
            <form
              className="mt-3 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
                setLimit(PAGE);
              }}
            >
              <PersonalFields profile={profile} onChange={update} />
              <ScoreFields stream="engineering" picked={saved.counsellings.filter((id) => id === 'josaa' || id === 'csab')} profile={profile} onChange={update} />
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
            <FactorSelect value={only} quizBranches={mine} all="All my priorities, in order" onChange={(v) => { setOnly(v); setLimit(PAGE); }} />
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
              {!mine.length && (
                <Link to={quizDone ? '/results' : '/quiz'} className="btn btn-secondary">
                  {quizDone ? 'See my quiz result' : 'Take the quiz'}
                </Link>
              )}
              <button
                type="button"
                aria-expanded={picking}
                className={`btn ${when ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setPicking(!picking)}
              >
                Closing rank by year
              </button>
            </div>
            {picking && data && (
              <RoundPicker rows={data.rows} value={when} onChange={(r) => { setWhen(r); setLimit(PAGE); }} />
            )}
          </div>
          <p className="border-l-2 border-gold pl-4">
            {when
              ? `Showing ${when.counselling} ${when.year} Round ${when.round} closing ranks. The list and seat chance follow this round.`
              : `Based on closing ranks up to ${latestYear} round ${latestRound}.`}{' '}
            Past cutoffs do not guarantee admission.
          </p>
          {early && !when && (
            <p role="alert" className="card">
              {latestYear} had {FINAL_ROUND[latestYear]} rounds and this data stops at round {latestRound}. Closing ranks
              often move in later rounds, so some colleges may be missing or look harder to get than they were.
            </p>
          )}
          {all.length > 0 && (
            <OptionFilters value={filters} options={filterOptions} onChange={(f) => { setFilters(f); setLimit(PAGE); }} />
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
          {all.length > 0 && (
            <p role="status" className="flex flex-wrap items-center gap-3 text-sm text-muted">
              Showing {eligible?.length} of {all.length} options
              {filtering && <button type="button" className="btn btn-secondary" onClick={clearFilters}>Clear filters</button>}
            </p>
          )}
          {all.length === 0 && (
            <p>
              {profile.main.common || profile.main.category || profile.advanced.common || profile.advanced.category
                ? 'No seats are within reach of these ranks in the data shown.'
                : 'Enter your JEE rank above to see colleges.'}
            </p>
          )}
          {all.length > 0 && eligible?.length === 0 && <p>No options match these filters. Clear one to see more.</p>}
          {(when ? when.counselling === 'JoSAA' : has('josaa')) && listFor('JoSAA')}
          {(when ? when.counselling === 'CSAB' : has('csab')) && listFor('CSAB')}
        </>
      )}
    </section>
  );
}