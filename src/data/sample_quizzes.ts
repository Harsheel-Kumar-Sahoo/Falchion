/** SAMPLE quizzes, written as placeholders. Not reviewed or validated: replace before release. */
import type { StreamId } from '../lib/streams';

export interface SampleQuiz {
  areas: string[];
  questions: { id: string; area: string; text: string }[];
}

const make = (prefix: string, rows: [area: string, first: string, second: string][]): SampleQuiz => ({
  areas: rows.map((r) => r[0]),
  // One question from every area, then the second round
  questions: [1, 2].flatMap((n) =>
    rows.map((r, i) => ({ id: `${prefix}-${n}-${i}`, area: r[0], text: `Would you enjoy ${r[n]}?` })),
  ),
});

const QUIZZES: Partial<Record<StreamId, SampleQuiz>> = {
  medical: make('medical', [
    ['Patient care', 'talking with patients and following their recovery', 'listening to someone describe their symptoms and working out what is wrong'],
    ['Surgery and procedures', 'doing careful work with your hands for a long time', 'fixing a problem directly, such as stitching or repairing'],
    ['Lab and diagnosis', 'studying samples to find the cause of a disease', 'reading scans or test reports closely'],
    ['Research', 'testing an idea through experiments over many months', 'reading new studies to see what is changing'],
    ['Public health', 'planning a health drive for a whole village or city', 'finding out why a disease is spreading in an area'],
  ]),
  law: make('law', [
    ['Courtroom practice', 'arguing a point in front of others', 'thinking of a reply quickly when someone challenges you'],
    ['Business law', 'checking a long agreement for gaps', 'helping two companies settle the terms of a deal'],
    ['Policy and public law', 'studying how a new rule would affect people', 'debating what the Constitution allows'],
    ['Criminal law', 'piecing together what happened from evidence', 'defending a person’s rights when they are accused'],
    ['Technology and ideas law', 'working out who owns a song, app or invention', 'thinking about rules for privacy and AI'],
  ]),
  design: make('design', [
    ['Product design', 'reshaping an everyday object so it is easier to use', 'building rough models to test an idea'],
    ['Visual communication', 'designing a poster that gets a message across', 'choosing type, colour and layout until it feels right'],
    ['Digital interfaces', 'planning the screens of an app', 'watching people use something to see where they get stuck'],
    ['Fashion and textiles', 'choosing fabrics and shaping clothes', 'following how styles change and why'],
    ['Spaces and exhibitions', 'arranging a room so people move through it easily', 'planning a stall, set or display'],
  ]),
  management: make('management', [
    ['Finance', 'working out where money is going in a business', 'comparing risks before investing'],
    ['Marketing', 'guessing why people choose one brand over another', 'planning how to launch a new product'],
    ['People and HR', 'helping a team settle a disagreement', 'deciding who would do well in a role'],
    ['Operations', 'making a slow process faster', 'planning stock and deliveries so nothing runs out'],
    ['Strategy and start-ups', 'deciding what a company should do next', 'turning your own idea into a small business'],
  ]),
};

export const sampleQuiz = (stream: string) => QUIZZES[stream as StreamId];
