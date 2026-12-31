import { useState } from 'react';
import { useNavigate } from 'react-router';
import StreamPicker from '../components/StreamPicker';
import { useSaved } from '../lib/storage';

export default function Settings() {
  const { saved, setName, setStream, clear } = useSaved();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(saved.name);
  const changed = draft.trim() !== '' && draft.trim() !== saved.name;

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
        <p role="status" className="text-sm text-muted">
          {draft.trim() === saved.name ? 'Saved.' : ''}
        </p>
      </form>

      <div className="rule space-y-3 pt-6">
        <h2>Stream</h2>
        <p>Changes are saved straight away. More streams will unlock here.</p>
        <StreamPicker value={saved.stream} onChange={setStream} />
      </div>

      <div className="rule space-y-3 pt-6">
        <h2>Your data</h2>
        <p>Remove your profile, quiz answers, rank details and saved lists from this browser.</p>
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