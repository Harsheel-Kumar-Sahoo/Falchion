import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import ReportView, { InstitutePhoto } from '../components/ReportView';
import infoData from '../data/institute_info.json';
import { isAdvancedInstitute, type Cutoffs, type Row } from '../lib/predict';
import { LOCATIONS, typeOf, type InstituteInfo } from '../lib/ranking';
import { slug } from '../lib/slug';
import { useSaved } from '../lib/storage';

const files = import.meta.glob<Cutoffs>('../data/cutoffs.json', { import: 'default' });
const INFO = infoData as Record<string, InstituteInfo>;

export default function InstitutePage() {
  const { id = '' } = useParams();
  const { saved } = useSaved();
  const [data, setData] = useState<Cutoffs | null>();

  useEffect(() => {
    const load = files['../data/cutoffs.json'];
    if (load) load().then(setData, () => setData(null));
    else setData(null);
  }, []);

  const title = data?.institutes.find((n) => slug(n) === id);
  useEffect(() => {
    document.title = `${title ?? 'Institute'} | Falchion`;
  }, [title]);

  if (data === undefined) return <p role="status">Loading…</p>;
  const at = data?.institutes.findIndex((n) => slug(n) === id) ?? -1;
  if (!data || at < 0) return <p>Institute not found. <Link to="/explore?view=institutions">See all institutions</Link></p>;

  const name = data.institutes[at];
  const info = INFO[name];
  const salary = info?.placement?.medianSalaryInr;
  const { category, pwd, female } = saved.profile;
  const seats = ['OPEN', category].flatMap((c) => (pwd ? [c, `${c} (PwD)`] : [c]));

  // For each kind of seat, keep only the latest year and round
  const latest = new Map<string, Row>();
  for (const row of data.rows) {
    const [institute, , , seat, gender, , year, round] = row;
    if (institute !== at || !seats.includes(seat) || (/female/i.test(gender) && !female)) continue;
    const key = row.slice(1, 6).join('|');
    const old = latest.get(key);
    if (!old || year > old[6] || (year === old[6] && round > old[7])) latest.set(key, row);
  }
  const courses = data.programmes
    .map((programme, p) => ({ programme, rows: [...latest.values()].filter((r) => r[1] === p) }))
    .filter((c) => c.rows.length)
    .sort((a, b) => a.programme.localeCompare(b.programme));

  const stats = [
    ['NIRF rank', info?.ranking ? `#${info.ranking.nirfRank}` : '—', info?.ranking ? `Engineering ${info.ranking.year}` : 'Not in top 100'],
    ['Median package', salary ? `₹${Number((salary / 100000).toFixed(2))} LPA` : '—', salary ? `NIRF ${info!.placement!.year}` : 'Not available'],
    ['Tuition a year', info?.fees ? `₹${info.fees.annualFeeInr.toLocaleString('en-IN')}` : '—', info?.fees ? `${info.fees.year}, before waivers` : 'Not available'],
    ['Entry through', isAdvancedInstitute(name) ? 'JEE Advanced' : 'JEE Main', ''],
  ];

  return (
    <article className="space-y-6">
      <Link to="/explore?view=institutions">All institutions</Link>
      <p className="flex flex-wrap gap-2">
        <span className="chip bg-lilac">{typeOf(name)}</span>
        <span className="tag">{LOCATIONS[name] ?? 'State not available'}</span>
      </p>
      <h1>{name}</h1>
      <InstitutePhoto id={id} />
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([label, value, note]) => (
          <div key={label} className="stat">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-serif text-xl font-extrabold">{value}</dd>
            {note && <dd className="text-sm text-muted">{note}</dd>}
          </div>
        ))}
      </dl>

      <section className="space-y-3">
        <h2>Closing ranks</h2>

        <p className="text-sm text-muted">
          Showing {seats.filter((s, i) => seats.indexOf(s) === i).join(', ')} seats.
          <Link to="/profile"> Change in your profile</Link>.
          Each rank is from the latest round we have. Past cutoffs do not guarantee admission.
        </p>

        {courses.map(({ programme, rows }) => (
          <div key={programme} className="card overflow-x-auto">
            <h3 className="font-semibold mb-3">{programme}</h3>

            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b">
                  <th className="p-3">Counselling</th>
                  <th className="p-3">Quota</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Gender</th>
                  <th className="p-3">Closing Rank</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.slice(2, 8).join('|')}
                    className="border-b rule"
                  >
                    <td className="p-3">{r[5]} {r[6]} R{r[7]}</td>
                    <td className="p-3">{r[2]}</td>
                    <td className="p-3">{r[3]}</td>
                    <td className="p-3">
                      {/female/i.test(r[4])
                        ? 'Female-only'
                        : 'Gender Neutral'}
                    </td>
                    <td className="p-3 font-semibold">
                      {r[8].toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </section>

      <ReportView kind="institutes" id={id} />
    </article>
  );
}