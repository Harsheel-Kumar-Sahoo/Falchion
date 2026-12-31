/** Shows a researched report from src/data/reports/, if one has been added. */
import { ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Report {
  updated: string;
  image?: { url: string; page: string; alt: string; author: string; license: string };
  sources?: { title: string; url: string }[];
  summary: string;
  sections: { title: string; points: { text: string; sources: string[] }[] }[];
}

const files = import.meta.glob<Report>('../data/reports/*/*.json', { import: 'default' });

const isWeb = (url: string) => /^https?:\/\//.test(url);

/** Campus photo from Wikimedia Commons, with the credit its licence asks for. */
export function InstitutePhoto({ id }: { id: string }) {
  const [image, setImage] = useState<Report['image']>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setImage(undefined);
    setFailed(false);
    files[`../data/reports/institutes/${id}.json`]?.().then(
      (report) => current && setImage(report.image),
      () => {},
    );
    return () => { current = false; };
  }, [id]);

  if (!image || failed || !isWeb(image.url)) return null;
  return (
    <figure>
      <img src={image.url} alt={image.alt} onError={() => setFailed(true)}
        className="h-48 w-full rounded-3xl border-2 border-navy object-cover sm:h-80" />
      <figcaption className="mt-1 text-sm text-muted">
        Photo: {image.author}, {image.license}.{' '}
        {isWeb(image.page) && <a href={image.page} target="_blank" rel="noopener noreferrer">Image details</a>}
      </figcaption>
    </figure>
  );
}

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
      <nav aria-label="Report sections" className="flex flex-wrap gap-2">
        {report.sections.map((section, n) => (
          <button key={section.title} type="button" className="chip min-h-11 cursor-pointer"
            onClick={() => {
              const el = document.getElementById(`section-${n}`) as HTMLDetailsElement;
              el.open = true;
              el.scrollIntoView();
            }}>
            {section.title}
          </button>
        ))}
      </nav>
      {report.sections.map((section, n) => (
        <details key={`${id}-${section.title}`} id={`section-${n}`} open={n === 0} className="card">
          <summary className="min-h-11 cursor-pointer content-center">
            <h2 className="inline">{section.title}</h2>
          </summary>
          <ul className="mt-2 space-y-3">
            {section.points.map((point, i) => (
              <li key={i}>
                <p>{point.text}</p>
                <p className="flex flex-wrap gap-3 text-sm">
                  {(point.sources ?? []).filter(isWeb).map((url, j) => (
                    <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">
                      Source {j + 1} <ExternalLink size={14} aria-hidden />
                    </a>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </details>
      ))}
      {!!report.sources?.length && (
        <section className="card">
          <h2>Sources</h2>
          <ul className="mt-2 space-y-2">
            {report.sources.filter((x) => isWeb(x.url)).map((x) => (
              <li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.title}</a></li>
            ))}
          </ul>
        </section>
      )}
      <p className="text-sm text-muted">Researched on {report.updated}. Check important details with the official source.</p>
    </div>
  );
}