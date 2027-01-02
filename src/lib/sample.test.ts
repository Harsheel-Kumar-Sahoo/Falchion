import { describe, expect, it } from 'vitest';
import { COUNSELLINGS, EXAMS } from '../data/counselling';
import { sampleQuiz } from '../data/sample_quizzes';
import { rankAreas } from './sample';

describe('sample quizzes', () => {
  it('has ten questions for each stream without a full quiz', () => {
    for (const s of ['medical', 'law', 'design', 'management']) expect(sampleQuiz(s)?.questions).toHaveLength(10);
  });

  it('puts the most liked area first and ignores "Not sure"', () => {
    const quiz = sampleQuiz('law')!;
    const [a, b] = quiz.questions.filter((q) => q.area === 'Business law');
    const ranked = rankAreas(quiz, { [a.id]: 5, [b.id]: 'not-sure' });
    expect(ranked[0]).toEqual({ area: 'Business law', score: 5 });
  });
});

describe('scores asked per counselling', () => {
  it('has a box for every exam a counselling needs', () => {
    for (const c of Object.values(COUNSELLINGS).flat()) {
      for (const key of c.needs) expect(EXAMS[key] ?? ['jeeMain', 'jeeAdvanced'].includes(key)).toBeTruthy();
    }
  });
});
