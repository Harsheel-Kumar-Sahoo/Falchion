/** First run: stream, counselling, then name. Also the screen shown after signing out. */
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import CounsellingPicker from '../components/CounsellingPicker';
import StreamPicker from '../components/StreamPicker';
import { ThemeToggle } from '../components/ui';
import { findCounselling } from '../data/counselling';
import { useSaved } from '../lib/storage';

export default function Welcome() {
  const { saved, createProfile, signIn, clear } = useSaved();
  const [step, setStep] = useState<'stream' | 'counselling' | 'name'>(saved.stream && !saved.counselling ? 'counselling' : 'stream');
  const [stream, setStream] = useState(saved.stream);
  const [name, setName] = useState(saved.name);
  const [counselling, setCounselling] = useState(saved.counselling);
  const picked = findCounselling(stream, counselling);

  return (
    <div className="mx-auto max-w-2xl px-5 pb-10">
      <header className="flex items-center justify-between py-4">
        <span className="font-serif text-3xl font-extrabold">Falchion</span>
        <ThemeToggle />
      </header>
      <main>
        {saved.signedOut ? (
          <section className="space-y-6 pt-4">
            <h1 className="break-words">You’re signed out</h1>
            <p>Your profile is still saved in this browser.</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn btn-primary" onClick={signIn}>Continue as {saved.name}</button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  if (!window.confirm('Delete the saved profile and start a new one?')) return;
                  clear();
                  setStep('stream');
                  setStream('');
                  setCounselling('');
                  setName('');
                }}
              >
                Start a new profile
              </button>
            </div>
          </section>
        ) : (
        <form
          className="space-y-6 pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!stream) return;
            if (step === 'stream') setStep('counselling');
            else if (!picked) return;
            else if (step === 'counselling') setStep('name');
            else if (name.trim()) createProfile(name.trim(), stream, picked.id);
          }}
        >
          {step === 'stream' ? (
            <>
              <h1>Choose your stream</h1>
              <p>Engineering has every feature. The others offer counselling links for now.</p>
              <StreamPicker value={stream} onChange={setStream} />
              <button type="submit" className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-50" disabled={!stream}>
                Continue <ArrowRight size={18} aria-hidden />
              </button>
            </>
          ) : step === 'counselling' && stream ? (
            <>
              <h1>Choose your counselling</h1>
              <p>You can change this later in Settings.</p>
              <CounsellingPicker stream={stream} value={counselling} onChange={setCounselling} />
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn btn-secondary" onClick={() => setStep('stream')}>
                  <ArrowLeft size={18} aria-hidden /> Back
                </button>
                <button type="submit" className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-50" disabled={!picked}>
                  Continue <ArrowRight size={18} aria-hidden />
                </button>
              </div>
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
                <button type="button" className="btn btn-secondary" onClick={() => setStep('counselling')}>
                  <ArrowLeft size={18} aria-hidden /> Back
                </button>
                <button type="submit" className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-50" disabled={!name.trim()}>
                  Create profile <ArrowRight size={18} aria-hidden />
                </button>
              </div>
            </>
          )}
        </form>
        )}
      </main>
    </div>
  );
}