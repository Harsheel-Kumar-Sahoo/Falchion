/** First run: stream, then the interest quiz, then sign up. Also the signed-out screen. */
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import CounsellingPicker from '../components/CounsellingPicker';
import { PersonalFields, ScoreFields } from '../components/ProfileFields';
import StreamPicker from '../components/StreamPicker';
import { ThemeToggle } from '../components/ui';
import { COUNSELLINGS } from '../data/counselling';
import { questions } from '../lib/catalog';
import { hasFinishedQuiz } from '../lib/scoring';
import { useSaved } from '../lib/storage';
import { streamName, type StreamId } from '../lib/streams';
import Quiz from './Quiz';
import SampleQuiz from './SampleQuiz';

const off = 'disabled:cursor-not-allowed disabled:opacity-50';

export default function Welcome() {
  const { saved, createProfile, setCounsellings, setOnboarded, signIn, clear } = useSaved();
  const navigate = useNavigate();
  const [choosing, setChoosing] = useState(!saved.stream);
  const [stream, setStream] = useState<StreamId | ''>(saved.stream);
  const [name, setName] = useState(saved.name);
  const [picked, setPicked] = useState(saved.counsellings);
  const [profile, setProfile] = useState(saved.profile);
  // Only ticks that belong to the stream on screen count
  // The quiz comes before sign up; finishing or skipping it sets "onboarded"
  const step = choosing || !stream ? 'stream' : !saved.onboarded ? 'quiz' : 'profile';
  const engineering = stream === 'engineering';
  const quizTaken = engineering
    ? hasFinishedQuiz(questions, saved.quiz.answers)
    : Object.keys(saved.sample).length > 0;
  const valid = stream ? picked.filter((id) => COUNSELLINGS[stream].some((c) => c.id === id)) : [];

  const missing = [!name.trim() && 'enter your name', !valid.length && 'tick at least one counselling'].filter(Boolean);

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
                  window.location.reload();
                }}
              >
                Start a new profile
              </button>
            </div>
          </section>
        ) : step === 'quiz' ? (
          <div className="space-y-4 pt-4">
            {engineering ? <Quiz /> : <SampleQuiz />}
            <button type="button" className="btn btn-secondary" onClick={() => setChoosing(true)}>
              Change stream
            </button>
          </div>
        ) : (
          <form
            className="space-y-6 pt-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!stream) return;
              if (step === 'stream') {
                setCounsellings(stream, saved.counsellings);
                setChoosing(false);
                return;
              }
              if (!name.trim() || !valid.length) return;
              createProfile(name.trim(), stream, valid, profile);
              navigate(!quizTaken ? '/' : engineering ? '/results' : '/quiz');
            }}
          >
            {step === 'stream' || !stream ? (
              <>
                <p className="eyebrow">Step 1 of 3</p>
                <h1>Choose your stream</h1>
                <p>Engineering has every feature. The other streams are still being built.</p>
                <StreamPicker value={stream} onChange={setStream} />
                <button type="submit" className={`btn btn-primary ${off}`} disabled={!stream}>
                  Continue <ArrowRight size={18} aria-hidden />
                </button>
              </>
            ) : (
              <>
                <p className="eyebrow">Step 3 of 3</p>
                <h1>Sign up</h1>
                {quizTaken && <p className="card font-semibold">Your quiz answers are saved. Sign up to see your result.</p>}
                <p>{streamName(stream)}. Everything stays in this browser.</p>
                <label className="block text-sm font-semibold">
                  Your name
                  <input type="text" required maxLength={40} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="font-normal" />
                </label>
                <PersonalFields profile={profile} onChange={setProfile} />
                <h2>Your counsellings</h2>
                <p>Tick every one you plan to take part in.</p>
                <CounsellingPicker stream={stream} value={valid} onChange={setPicked} />
                {valid.length > 0 && (
                  <>
                    <h2>Your scores</h2>
                    <p>Leave a box empty if you don’t have that result yet. You can add it later in Settings.</p>
                    <ScoreFields stream={stream} picked={valid} profile={profile} onChange={setProfile} />
                  </>
                )}
                {missing.length > 0 && (
                  <p id="missing" role="status" className="text-sm font-semibold text-gold-ink">
                    To continue, {missing.join(' and ')}.
                  </p>
                )}
                <div className="flex flex-wrap gap-3">
                  <button type="button" className="btn btn-secondary" onClick={() => setOnboarded(false)}>
                    <ArrowLeft size={18} aria-hidden /> Back
                  </button>
                  <button type="submit" className={`btn btn-primary ${off}`} disabled={missing.length > 0} aria-describedby={missing.length ? 'missing' : undefined}>
                    {quizTaken ? 'Sign up and see my result' : 'Sign up'} <ArrowRight size={18} aria-hidden />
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
