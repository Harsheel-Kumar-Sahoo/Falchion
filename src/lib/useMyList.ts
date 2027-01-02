/** The saved list with current fit labels, and what is needed to sort it. */
import { useMemo } from 'react';
import stateData from '../data/institute_states.json';
import { useBranchData } from './branchData';
import { dimensionIds, questions } from './catalog';
import { predict } from './predict';
import { withCurrentBands } from './preferences';
import { questionsFor, scoreQuiz } from './scoring';
import { useSaved } from './storage';
import { useCutoffs } from './useCutoffs';

export function useMyList() {
  const { saved } = useSaved();
  const { scores } = useBranchData();
  const data = useCutoffs();
  const options = useMemo(
    () => (data ? predict(data, saved.profile, stateData as Record<string, string[]>).options : []),
    [data, saved.profile],
  );
  const quiz = scoreQuiz(questionsFor(questions, saved.quiz.mode), saved.quiz.answers, dimensionIds, scores);
  return { data, choices: withCurrentBands(saved.choices, options), quizBranches: quiz.top.map((r) => r.branchId) };
}
