/** Personal details, and the scores needed by the counsellings you picked. */
import { useEffect, useRef, useState } from 'react';
import { STATES } from '../config/prediction';
import { COUNSELLINGS, EXAMS } from '../data/counselling';
import type { ExamRanks, Profile } from '../lib/predict';
import { isValidRank, MAX_RANK } from '../lib/rankLimits';
import type { StreamId } from '../lib/streams';

interface Props {
  profile: Profile;
  onChange: (p: Profile) => void;
}

/** Keeps what was typed on screen, but only saves a rank that can exist. */
function RankInput({ exam, label, value, save }: { exam: keyof typeof MAX_RANK; label: string; value?: number; save: (v?: number) => void }) {
  const [draft, setDraft] = useState(value?.toString() ?? '');
  const ref = useRef<HTMLInputElement>(null);
  const error = draft && !isValidRank(exam, Number(draft)) ? `Enter a whole number from 1 to ${MAX_RANK[exam].toLocaleString('en-IN')}.` : '';
  useEffect(() => {
    if (value !== undefined) setDraft(String(value));
  }, [value]);
  useEffect(() => {
    ref.current?.setCustomValidity(error); // stops the form from being submitted
  }, [error]);
  return (
    <label className="block text-sm font-semibold">
      {label}
      <input
        ref={ref} type="number" min={1} max={MAX_RANK[exam]} step={1} inputMode="numeric" className="font-normal"
        aria-invalid={Boolean(error)} value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          const n = Number(e.target.value);
          save(isValidRank(exam, n) ? n : undefined);
        }}
      />
      {error && <span role="alert" className="block font-normal text-error">{error}</span>}
    </label>
  );
}

export function PersonalFields({ profile, onChange }: Props) {
  const update = (change: Partial<Profile>) => onChange({ ...profile, ...change });
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-sm font-semibold">
          Gender
          <select className="font-normal" value={profile.female ? 'f' : 'n'} onChange={(e) => update({ female: e.target.value === 'f' })}>
            <option value="n">Male or other</option>
            <option value="f">Female</option>
          </select>
        </label>
        <label className="block text-sm font-semibold">
          State where you passed Class 12
          <select required className="font-normal" value={profile.homeState} onChange={(e) => update({ homeState: e.target.value })}>
            <option value="">Choose</option>
            {STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Category
          <select className="font-normal" value={profile.category} onChange={(e) => update({ category: e.target.value as Profile['category'] })}>
            {['OPEN', 'EWS', 'OBC-NCL', 'SC', 'ST'].map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" className="size-4" checked={profile.pwd} onChange={(e) => update({ pwd: e.target.checked })} />
        I have PwD status
      </label>
    </div>
  );
}

export function ScoreFields({ stream, picked, profile, onChange }: Props & { stream: StreamId; picked: string[] }) {
  const chosen = COUNSELLINGS[stream].filter((c) => picked.includes(c.id));
  // Each exam is asked once, however many counsellings use it
  const needed = [...new Set(chosen.flatMap((c) => c.needs))];
  const usedBy = (exam: string) => chosen.filter((c) => c.needs.includes(exam)).map((c) => c.name).join(', ');
  const toNumber = (v: string) => (v ? Number(v) : undefined);

  const box = (label: string, value: number | undefined, save: (v: number | undefined) => void, max?: number) => (
    <label key={label} className="block text-sm font-semibold">
      {label}
      <input type="number" min={0} max={max} step="any" inputMode="decimal" className="font-normal" value={value ?? ''} onChange={(e) => save(toNumber(e.target.value))} />
    </label>
  );

  const jee = (exam: 'main' | 'advanced', key: string, title: string) => {
    const rank = (field: keyof ExamRanks, label: string) =>
      <RankInput key={`${exam}-${field}`} exam={exam} label={label} value={profile[exam][field]} save={(v) => onChange({ ...profile, [exam]: { ...profile[exam], [field]: v } })} />;
    return (
      <fieldset className="rule space-y-2 pt-3">
        <legend className="pr-3 font-semibold">{title}</legend>
        <p className="text-sm text-muted">For {usedBy(key)}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {rank('common', 'Common rank (CRL)')}
          {profile.category !== 'OPEN' && rank('category', `${profile.category} category rank`)}
          {profile.pwd && rank('commonPwd', 'CRL-PwD rank')}
          {profile.pwd && profile.category !== 'OPEN' && rank('categoryPwd', `${profile.category}-PwD rank`)}
        </div>
      </fieldset>
    );
  };

  return (
    <div className="space-y-4">
      {needed.includes('jeeMain') && jee('main', 'jeeMain', 'JEE Main')}
      {needed.includes('jeeAdvanced') && jee('advanced', 'jeeAdvanced', 'JEE Advanced (leave empty if not qualified)')}
      <div className="grid gap-3 sm:grid-cols-2">
        {needed.filter((k) => EXAMS[k]).map((k) => (
          <div key={k}>
            {box(EXAMS[k].label, profile.scores?.[k], (v) => {
              const scores = { ...profile.scores };
              if (v === undefined) delete scores[k];
              else scores[k] = v;
              onChange({ ...profile, scores });
            }, EXAMS[k].max)}
            <p className="text-sm text-muted">For {usedBy(k)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
