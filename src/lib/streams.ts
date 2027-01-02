import { Briefcase, HeartPulse, Palette, Scale, Wrench } from 'lucide-react';

export type StreamId = 'engineering' | 'medical' | 'law' | 'design' | 'management';

/** `live` means the full tools are ready. Other streams have a sample quiz and limited college data. */
export const STREAMS = [
  { id: 'engineering', name: 'Engineering', exams: 'JEE Main · JEE Advanced', icon: Wrench, colour: 'bg-lime', live: true },
  { id: 'medical', name: 'Medical', exams: 'NEET UG', icon: HeartPulse, colour: 'bg-coral', live: false },
  { id: 'law', name: 'Law', exams: 'CLAT · AILET', icon: Scale, colour: 'bg-lilac', live: false },
  { id: 'design', name: 'Design', exams: 'UCEED · CEED · NID DAT', icon: Palette, colour: 'bg-sky', live: false },
  { id: 'management', name: 'Management', exams: 'CAT · XAT · CMAT', icon: Briefcase, colour: 'bg-beige text-navy!', live: false },
] as const;

export const streamName = (id: string) => STREAMS.find((s) => s.id === id)?.name ?? 'Not selected';