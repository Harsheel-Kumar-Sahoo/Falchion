/** Shows a researched report from src/data/reports/, if one has been added. */
import { ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Report {
  updated: string;
  summary: string;
  sections: { title: string; points: { text: string; sources: string[] }[] }[];
}

const files = import.meta.glob<Report>('../data/reports/*/*.json', { import: 'default' });

export default function ReportView({ kind, id }: { kind: 'institutes' | 'branches'; id: string }) {
  const path = `../data/reports/${kind}/${id}.json`;
  const [loaded, setLoaded] = useState<{ path: string; report: Report | null }>();

  useEffect(() => {
    const load = files[path];
    if (!load) return setLoaded({ path, report: null });
    load().then(
      (report) => setLoaded({ path, report: Array.isArray(report?.sections) ? report : null }),
      () => setLoaded({ path, report: null }),
    );
  }, [path]);

  if (loaded?.path !== path) return <p role="status">Loading report…</p>;
  const { report } = loaded;
  if (!report) return <p className="card">A detailed report has not been added yet.</p>;

  return (
    <div className="space-y-4">
      <p className="text-lg">{report.summary}</p>
      {report.sections.map((section) => (
        <section key={section.title} className="card">
          <h2>{section.title}</h2>
          <ul className="mt-2 space-y-3">
            {section.points.map((point) => (
              <li key={point.text}>
                <p>{point.text}</p>
                <p className="flex flex-wrap gap-3 text-sm">
                  {(point.sources ?? [])
                    .filter((url) => url.startsWith('https://') || url.startsWith('http://'))
                    .map((url, i) => (
                      <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">
                        Source {i + 1} <ExternalLink size={14} aria-hidden />
                      </a>
                    ))}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="text-sm text-muted">Researched on {report.updated}. Check important details with the official source.</p>
    </div>
  );
}
