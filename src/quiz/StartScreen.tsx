import { ArrowRight, RotateCcw } from 'lucide-react';
import { en } from '../i18n/en';
import type { Mode } from './data';

interface Props {
  savedCount: number;
  onStart: (mode: Mode) => void;
  onRestart: () => void;
}

export default function StartScreen({ savedCount, onStart, onRestart }: Props) {
  return (
    <section className="space-y-6">
      <p className="eyebrow">{en.start.eyebrow}</p>
      <h1>{en.start.title}</h1>
      <p className="max-w-prose">{en.start.intro}</p>
      <div className="flex flex-col items-start gap-3">
        {(['quick', 'detailed'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onStart(mode)}
            className={`btn w-full justify-between py-2 text-left sm:w-96 ${mode === 'quick' ? 'btn-primary' : 'btn-secondary'}`}
          >
            {en.start[mode]}
            <ArrowRight size={18} aria-hidden className="shrink-0" />
          </button>
        ))}
      </div>
      {savedCount > 0 && (
        <div className="rule space-y-3 pt-4">
          <p className="text-muted">{en.start.saved(savedCount)}</p>
          <button type="button" onClick={onRestart} className="btn btn-secondary">
            <RotateCcw size={18} aria-hidden />
            {en.restart}
          </button>
        </div>
      )}
    </section>
  );
}