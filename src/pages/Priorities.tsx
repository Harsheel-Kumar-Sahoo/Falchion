import { ArrowRight } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import SortableList from '../components/SortableList';
import infoData from '../data/institute_info.json';
import { useBranchData } from '../lib/branchData';
import { dimensionIds, questions } from '../lib/catalog';
import { CRITERIA, hasData, rankOptions, type InstituteInfo } from '../lib/ranking';
import { questionsFor, scoreQuiz } from '../lib/scoring';
import { useSaved } from '../lib/storage';
import { useMyList } from '../lib/useMyList';

export default function Priorities() {
  const { saved, setRanking, setOnboarded, setChoices } = useSaved();
  const list = useMyList();
  const [params] = useSearchParams();
  const forList = params.get('from') === 'list' && saved.choices.length > 0;
  const { scores } = useBranchData();
  const navigate = useNavigate();
  const quiz = scoreQuiz(questionsFor(questions, saved.quiz.mode), saved.quiz.answers, dimensionIds, scores);
  const quizBranches = quiz.top.map((r) => r.branchId);

  return (
    <section className="max-w-2xl space-y-5">
      {!forList && !saved.onboarded && <p className="eyebrow">Step 3 of 3</p>}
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
            {c === 'home' && !saved.profile.homeState && (
              <span className="tag">Add your home state in your JEE details to use this</span>
            )}
            {c === 'placement' && !hasData(c, infoData as Record<string, InstituteInfo>, quizBranches) && (
                <span className="tag">Not enough data yet, so it will not change the order</span>
              )}
          </>
        )}
      />
      {forList && <p className="card">Sorting replaces the current order of your list. You can still move anything afterwards.</p>}
      <button
        type="button"
        className="btn btn-primary"
        disabled={forList && list.data === undefined}
        onClick={() => {
          if (forList) {
            setChoices(
              (['JoSAA', 'CSAB'] as const).flatMap((c) =>
                rankOptions(list.choices.filter((x) => x.counselling === c), saved.ranking, list.quizBranches, infoData as Record<string, InstituteInfo>, saved),
              ),
            );
            navigate('/preferences', { state: { sorted: true } });
            return;
          }
          setOnboarded(true);
          navigate('/predict');
        }}
      >
        {forList ? 'Sort my list' : 'Show my institutes and branches'} <ArrowRight size={18} aria-hidden />
      </button>
      {forList && <Link to="/preferences" className="btn btn-secondary ml-3">Keep my order</Link>}
    </section>
  );
}