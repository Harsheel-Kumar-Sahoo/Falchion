/** Rank and eligibility inputs, used on the first screen and on the college list. */
import { STATES } from '../config/prediction';
import type { ExamRanks, Profile } from '../lib/predict';

export default function RankFields({ profile, onChange }: { profile: Profile; onChange: (p: Profile) => void }) {
  const update = (change: Partial<Profile>) => onChange({ ...profile, ...change });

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

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-sm font-semibold">
          Category
          <select className="font-normal" value={profile.category} onChange={(e) => update({ category: e.target.value as Profile['category'] })}>
            {['OPEN', 'EWS', 'OBC-NCL', 'SC', 'ST'].map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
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
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" className="size-4" checked={profile.pwd} onChange={(e) => update({ pwd: e.target.checked })} />
        I have PwD status
      </label>
      <p className="text-sm text-muted">
        Female candidates can also get female-only (supernumerary) seats. Your Class 12 state decides the home-state quota at
        NITs, even if you live somewhere else.
      </p>
      {examFields('main', 'JEE Main')}
      {examFields('advanced', 'JEE Advanced (for IIT seats; leave empty if not qualified)')}
      <p className="text-sm text-muted">These details stay in this browser.</p>
    </div>
  );
}
