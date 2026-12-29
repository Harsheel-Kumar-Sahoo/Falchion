import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router';
import RankFields from '../components/RankFields';
import { useSaved } from '../lib/storage';

export default function Start() {
  const { saved, setProfile, setOnboarded } = useSaved();
  const navigate = useNavigate();

  return (
    <form
      className="max-w-3xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        navigate('/quiz');
      }}
    >
      <p className="eyebrow">Step 1 of 3</p>
      <h1>Your JEE details</h1>
      <p>We use these to find seats within your reach. Next comes a short interest quiz.</p>
      <RankFields profile={saved.profile} onChange={setProfile} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn btn-primary">
          Continue to the quiz <ArrowRight size={18} aria-hidden />
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setOnboarded(true);
            navigate('/');
          }}
        >
          Skip, I just want to explore
        </button>
      </div>
    </form>
  );
}