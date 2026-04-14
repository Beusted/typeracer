import { CharState } from '@/types';

export function calculateWPM(charCount: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  const minutes = elapsedMs / 1000 / 60;
  const words = charCount / 5;
  return Math.round(words / minutes);
}

export function calculateAccuracy(charStates: CharState[], totalQuoteLength: number): number {
  if (totalQuoteLength === 0) return 100;
  const correctCount = charStates.filter(s => s === 'correct').length;
  return Math.round((correctCount / totalQuoteLength) * 100);
}
