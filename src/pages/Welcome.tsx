/** First run: pick a stream, then create a profile with a name. */
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import StreamPicker from '../components/StreamPicker';
import { ThemeToggle } from '../components/ui';
import { useSaved } from '../lib/storage';

export default function Welcome() {
  const { saved, createProfile } = useSaved();
  const [step, setStep] = useState<'stream' | 'name'>('stream');
  const [stream, setStream] = useState(saved.stream);
  const [name, setName] = useState(saved.name);

  return (
    <div className="mx-auto max-w-2xl px-5 pb-10">
      <header className="flex items-center justify-between py-4">
        <span className="font-serif text-3xl font-extrabold">Falchion</span>
        <ThemeToggle />
      </header>
      <main>
        <form
          className="space-y-6 pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!stream) return;
            if (step === 'stream') setStep('name');
            else if (name.trim()) createProfile(name.trim(), stream);
          }}
        >
          {step === 'stream' ? (
            <>
              <h1>Choose your stream</h1>
              <p>Engineering is open now. The others are on the way.</p>
              <StreamPicker value={stream} onChange={setStream} />
              <button type="submit" className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-50" disabled={!stream}>
                Continue <ArrowRight size={18} aria-hidden />
              </button>
            </>
          ) : (
            <>
              <h1>Create your profile</h1>
              <p>What should we call you? Your profile stays in this browser.</p>
              <label className="block text-sm font-semibold">
                Your name
                <input type="text" autoFocus required maxLength={40} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="font-normal" />
              </label>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn btn-secondary" onClick={() => setStep('stream')}>
                  <ArrowLeft size={18} aria-hidden /> Back
                </button>
                <button type="submit" className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-50" disabled={!name.trim()}>
                  Create profile <ArrowRight size={18} aria-hidden />
                </button>
              </div>
            </>
          )}
        </form>
      </main>
    </div>
  );
}