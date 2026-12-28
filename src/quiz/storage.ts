import type { Mode } from './data';
import type { AnswerMap } from './scoring';

export interface Progress {
  screen: 'start' | 'quiz' | 'results';
  mode: Mode;
  index: number;
  answers: AnswerMap;
}

const KEY = 'qunivo.quiz.v1';
export const EMPTY: Progress = { screen: 'start', mode: 'quick', index: 0, answers: {} };

export function loadProgress(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return saved?.answers ? { ...EMPTY, ...saved } : EMPTY;
  } catch {
    return EMPTY; // storage blocked or damaged: start fresh
  }
}

export function saveProgress(progress: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // storage blocked or full: the quiz still works until the tab closes
  }
}