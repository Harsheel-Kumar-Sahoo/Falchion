import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

export default function Home() {
  return (
    <section className="max-w-2xl space-y-6">
      <h1>Find engineering branches that match what you enjoy doing</h1>
      <p>
        Choosing a branch by rank or salary talk can hide the everyday question: what will you actually spend your time
        on? Qunivo asks about activities you enjoy and shows branches that use them.
      </p>
      <p className="text-muted">No login, no OTP. Nothing you answer leaves this browser.</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/quiz" className="btn btn-primary">
          Start the quiz <ArrowRight size={18} aria-hidden />
        </Link>
        <Link to="/explore" className="btn btn-secondary">
          Browse programmes and branches
        </Link>
      </div>
    </section>
  );
}
