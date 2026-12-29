import { Check, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { BANDS, FINAL_ROUND, STATES } from '../config/prediction';
import extraBranches from '../data/programme_branches_extra.json';
import stateData from '../data/institute_states.json';
import { choiceId } from '../lib/preferences';
import { useBranchData } from '../lib/branchData';
import { dimensionIds, programmes, questions } from '../lib/catalog';
import { predict, type Cutoffs, type ExamRanks, type Option, type Profile } from '../lib/predict';
import { questionsFor, scoreQuiz } from '../lib/scoring';
import { useSaved } from '../lib/storage';

const files = import.meta.glob<Cutoffs>('../data/cutoffs.json', { import: 'default' });
const STATES_BY_INSTITUTE = stateData as Record<string, string[]>;
const branchOf = new Map<string, string>([
  ...Object.entries(extraBranches as Record<string, string>),
  ...programmes.map((p): [string, string] => [p.officialName.replace(/\s+/g, ' '), p.branchId]),
]);
const PAGE = 30;

export default function Predict() {
  const { saved, setProfile, setChoices } = useSaved();
  const { loading, scores, name } = useBranchData();
  const [data, setData] = useState<Cutoffs | null>();
  const [submitted, setSubmitted] = useState(false);
  const [onlyMine, setOnlyMine] = useState(true);
  const [limit, setLimit] = useState(PAGE);
  const profile = saved.profile;

  useEffect(() => {
    const load = files['../data/cutoffs.json'];
    if (load) load().then(setData, () => setData(null));
    else setData(null);
  }, []);

  if (loading || data === undefined) return <p role="status">Loading…</p>;

  const quiz = scoreQuiz(questionsFor(questions, saved.quiz.mode), saved.quiz.answers, dimensionIds, scores);
  if (quiz.status === 'incomplete' || quiz.status === 'uniform') {
    return (
      <section className="space-y-4">
        <h1>Take the quiz first</h1>
        <p>Your college list is ordered by the branches that match your answers.</p>
        <Link to="/quiz" className="btn btn-primary">Go to the quiz</Link>
      </section>
    );
  }
  const mine = quiz.top.map((r) => r.branchId);

  const update = (change: Partial<Profile>) => {
    setProfile({ ...profile, ...change });
    setSubmitted(false);
  };

  const rankInput = (exam: 'main' | 'advanced', key: keyof ExamRanks, label: string, required = false) => (
    <label className="block text-sm font-semibold">
      {label}
      <input
        type="number" min={1} step={1} inputMode="numeric" required={required} className="font-normal"
        value={profile[exam][key] ?? ''}
        onChange={(e) => update({ [exam]: { ...profile[exam], [key]: e.target.value ? Number(e.target.value) : undefined } })}
      />
    </label>
  );

  const examFields = (exam: 'main' | 'advanced', title: string) => (
    <fieldset className="rule space-y-3 pt-3">
      <legend className="pr-3 font-semibold">{title}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {rankInput(exam, 'common', 'Common rank (CRL)', exam === 'main')}
        {profile.category !== 'OPEN' && rankInput(exam, 'category', `${profile.category} category rank`)}
        {profile.pwd && rankInput(exam, 'commonPwd', 'CRL-PwD rank')}
        {profile.pwd && profile.category !== 'OPEN' && rankInput(exam, 'categoryPwd', `${profile.category}-PwD rank`)}
      </div>
    </fieldset>
  );

  const result = submitted && data ? predict(data, profile, STATES_BY_INSTITUTE) : null;
  const fit = (o: Option) => {
    const at = mine.indexOf(branchOf.get(o.programme) ?? '');
    return at < 0 ? mine.length : at;
  };
  const bandOrder = (o: Option) => BANDS.findIndex((b) => b.id === o.band);
  const shown = result?.options
    .filter((o) => !onlyMine || !mine.length || fit(o) < mine.length)
    .sort((a, b) => fit(a) - fit(b) || bandOrder(a) - bandOrder(b) || a.median - b.median);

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
                <p className="text-sm">
                  {branch && mine.includes(branch)
                    ? `${name(branch)} is number ${mine.indexOf(branch) + 1} in your quiz results. `
                    : 'Not one of your quiz branches. '}
                  Your rank {o.rank} against a median closing rank of {o.median} ({o.seat}, {o.quota} quota, {o.gender}).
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
      <h1>Colleges for your rank</h1>
      {!data ? (
        <p className="card border-dashed">
          Cutoff data has not been added yet, so no colleges can be listed. See README.md for how to add it.
        </p>
      ) : (
        <>
          {data.sample && (
            <p role="alert" className="card font-semibold">SAMPLE data. These colleges and ranks are made up.</p>
          )}
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
              setLimit(PAGE);
            }}
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block text-sm font-semibold">
                Category
                <select className="font-normal" value={profile.category} onChange={(e) => update({ category: e.target.value as Profile['category'] })}>
                  {['OPEN', 'EWS', 'OBC-NCL', 'SC', 'ST'].map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="block text-sm font-semibold">
                Seat pool
                <select className="font-normal" value={profile.female ? 'f' : 'n'} onChange={(e) => update({ female: e.target.value === 'f' })}>
                  <option value="n">Gender-neutral only</option>
                  <option value="f">Female candidate (both pools)</option>
                </select>
              </label>
              <label className="block text-sm font-semibold">
                Home state (Class 12)
                <select required className="font-normal" value={profile.homeState} onChange={(e) => update({ homeState: e.target.value })}>
                  <option value="">Choose</option>
                  {STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
            </div>
            <label className="flex min-h-11 items-center gap-3">
              <input type="checkbox" className="size-4" checked={profile.pwd} onChange={(e) => update({ pwd: e.target.checked })} />
              I am eligible for PwD seats
            </label>
            {examFields('main', 'JEE Main')}
            {examFields('advanced', 'JEE Advanced (leave empty if not qualified)')}
            <p className="text-sm text-muted">These details stay in this browser.</p>
            <button type="submit" className="btn btn-primary">Show colleges</button>
          </form>
        </>
      )}

      {saved.choices.length > 0 && (
        <Link to="/preferences" className="btn btn-primary">
          Open my preference list ({saved.choices.length})
        </Link>
      )}

      {result && (
        <>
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