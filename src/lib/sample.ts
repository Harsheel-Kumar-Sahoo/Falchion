import type { SampleQuiz } from '../data/sample_quizzes';
import type { Answers } from './scoring';

/** Areas from most to least liked. "Not sure" and unanswered questions are not scored. */
export function rankAreas(quiz: SampleQuiz, answers: Answers) {
  return quiz.areas
    .map((area) => {
      const rated = quiz.questions
        .filter((q) => q.area === area)
        .map((q) => answers[q.id])
        .filter((a): a is 1 | 2 | 3 | 4 | 5 => typeof a === 'number');
      return { area, score: rated.length ? rated.reduce((sum: number, a) => sum + a, 0) / rated.length : 0 };
    })
    .sort((a, b) => b.score - a.score);
}

export const level = (score: number) => (score >= 4 ? 'Strong interest' : score >= 3 ? 'Some interest' : 'Less interest');
