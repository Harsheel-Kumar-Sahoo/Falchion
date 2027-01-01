import { Briefcase, HeartPulse, Palette, Scale, Wrench } from 'lucide-react';

export type StreamId = 'engineering' | 'medical' | 'law' | 'design' | 'management';

/** Set `live` to true when a stream is ready: onboarding, Settings and Home all follow it. */
export const STREAMS = [
  { id: 'engineering', name: 'Engineering', exams: 'JEE Main · JEE Advanced', icon: Wrench, colour: 'bg-lime', live: true },
  { id: 'medical', name: 'Medical', exams: 'NEET UG', icon: HeartPulse, colour: 'bg-coral', live: false },
  { id: 'law', name: 'Law', exams: 'CLAT · AILET', icon: Scale, colour: 'bg-lilac', live: false },
  { id: 'design', name: 'Design', exams: 'UCEED · CEED · NID DAT', icon: Palette, colour: 'bg-sky', live: false },
  { id: 'management', name: 'Management', exams: 'CAT · XAT · CMAT', icon: Briefcase, colour: 'bg-beige text-navy!', live: false },
] as const;

export const isLive = (id: string) => STREAMS.some((s) => s.id === id && s.live);

export const streamName = (id: string) => STREAMS.find((s) => s.id === id)?.name ?? 'Not selected';