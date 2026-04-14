export interface KeystrokeEvent {
  key: string;
  type: 'keydown' | 'keyup';
  timestamp: number; // ms relative to session start
}

export type CharState = 'untyped' | 'correct' | 'incorrect';

export interface SessionResult {
  wpm: number;
  accuracy: number;
  rawData: KeystrokeEvent[];
  totalTimeMs: number;
  quoteText: string;
}
