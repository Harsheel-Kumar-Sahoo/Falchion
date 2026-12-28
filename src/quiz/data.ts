import branchData from './branches_mapped.json';
import quizData from './quiz.json';
import type { BranchProfile, QuizQuestion } from './scoring';

export type Mode = 'quick' | 'detailed';

export const questions = (quizData as QuizQuestion[]).slice().sort((a, b) => a.order - b.order);
export const branches = branchData as BranchProfile[];

export const questionsFor = (mode: Mode) =>
  mode === 'quick' ? questions.filter((q) => q.set === 'quick') : questions;