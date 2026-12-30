import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router';
import SortableList from '../components/SortableList';
import infoData from '../data/institute_info.json';
import { useBranchData } from '../lib/branchData';
import { dimensionIds, questions } from '../lib/catalog';
import { CRITERIA, hasData, INSTITUTE_TYPES, type InstituteInfo, type InstituteType } from '../lib/ranking';
import { questionsFor, scoreQuiz } from '../lib/scoring';
import { useSaved } from '../lib/storage';

export default function Priorities() {
  const { saved, setRanking, setOnboarded, setInstituteType } = useSaved();
  const { scores } = useBranchData();
  const navigate = useNavigate();
  const quiz = scoreQuiz(questionsFor(questions, saved.quiz.mode), saved.quiz.answers, dimensionIds, scores);
  const quizBranches = quiz.top.map((r) => r.branchId);

  return (
    <section className="max-w-2xl space-y-5">
      <p className="eyebrow">Step 3 of 3</p>
      <h1>What do you want most?</h1>
      <p>
        Put the most important at the top. The first one sorts your list; the next ones separate ties. Drag an item, or use
        the arrows.
      </p>
      {quizBranches.length === 0 && (
        <p role="alert" className="card">Your quiz answers could not pick out branches, so interest will not count yet.</p>
      )}
      <SortableList
        items={saved.ranking}
        idOf={(c) => c}
        labelOf={(c) => CRITERIA[c].title}
        onChange={setRanking}
        render={(c, i) => (
          <>
            <h3>
              {i + 1}. {CRITERIA[c].title}
            </h3>
            <p className="text-sm text-muted">{CRITERIA[c].detail}</p>
            {c === 'type' && (
              <label className="mt-2 block text-sm font-semibold">
                Which type first?
                <select
                  className="font-normal"
                  value={saved.instituteType}
                  onChange={(e) => setInstituteType(e.target.value as InstituteType | '')}
                >
                  <option value="">No preference</option>
                  {INSTITUTE_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
            )}
            {c === 'home' && !saved.profile.homeState && (
              <span className="tag">Add your home state in your JEE details to use this</span>
            )}
            {!['interest', 'type', 'home'].includes(c) &&
              !hasData(c, infoData as Record<string, InstituteInfo>, quizBranches) && (
                <span className="tag">Not enough data yet, so it will not change the order</span>
              )}
          </>
        )}
      />
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => {
          setOnboarded(true);
          navigate('/predict');
        }}
      >
        Show my institutes and branches <ArrowRight size={18} aria-hidden />
      </button>
    </section>
  );
}