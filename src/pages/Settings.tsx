import { useState } from 'react';
import { useNavigate } from 'react-router';
import CounsellingPicker from '../components/CounsellingPicker';
import { PersonalFields, ScoreFields } from '../components/ProfileFields';
import StreamPicker from '../components/StreamPicker';
import { useSaved } from '../lib/storage';
import type { StreamId } from '../lib/streams';

export default function Settings() {
  const { saved, setName, setCounsellings, setProfile, clear } = useSaved();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(saved.name);
  // A new stream is only saved once it has a counselling
  const [next, setNext] = useState<StreamId | ''>('');
  const [nextPicked, setNextPicked] = useState<string[]>([]);
  const changed = draft.trim() !== '' && draft.trim() !== saved.name;
  const stream = next || saved.stream;
  if (!stream) return null;
  const switching = stream !== saved.stream;

  return (
    <section className="max-w-2xl space-y-8">
      <h1>Settings</h1>

      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (changed) setName(draft.trim());
        }}
      >
        <h2>Your name</h2>
        <label className="block text-sm font-semibold">
          Name
          <input type="text" required maxLength={40} autoComplete="name" value={draft} onChange={(e) => setDraft(e.target.value)} className="font-normal" />
        </label>
        <button type="submit" className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-50" disabled={!changed}>
          Save name
        </button>
      </form>

      <div className="rule space-y-3 pt-6">
        <h2>Stream</h2>
        <StreamPicker
          value={stream}
          onChange={(id) => {
            setNext(id);
            setNextPicked([]);
          }}
        />
        <h2 className="pt-3">Counsellings</h2>
        <p role="status">{switching ? 'Tick at least one, then save your new stream.' : 'Changes are saved straight away.'}</p>
        <CounsellingPicker
          stream={stream}
          value={switching ? nextPicked : saved.counsellings}
          onChange={switching ? setNextPicked : (ids) => setCounsellings(stream, ids)}
          keepOne={!switching}
        />
        {switching && (
          <button
            type="button"
            className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!nextPicked.length}
            onClick={() => {
              setCounsellings(stream, nextPicked);
              setNext('');
            }}
          >
            Save new stream
          </button>
        )}
      </div>

      {!switching && (
        <div className="rule space-y-3 pt-6">
          <h2>Your details and scores</h2>
          <p>Changes are saved straight away.</p>
          <PersonalFields profile={saved.profile} onChange={setProfile} />
          <ScoreFields stream={stream} picked={saved.counsellings} profile={saved.profile} onChange={setProfile} />
        </div>
      )}

      <div className="rule space-y-3 pt-6">
        <h2>Your data</h2>
        <p>Remove your profile, quiz answers, scores and saved lists from this browser.</p>
        <button
          type="button"
          className="btn btn-secondary text-error"
          onClick={() => {
            if (!window.confirm('Delete your profile and all saved data from this browser?')) return;
            clear();
            navigate('/');
          }}
        >
          Delete all my data
        </button>
      </div>
    </section>
  );
}
