'use client';

import { useState, useCallback } from 'react';
import TypingTest from '@/components/TypingTest';
import Summary from '@/components/Summary';
import { KeystrokeEvent, CharState, SessionResult } from '@/types';
import { getRandomQuote, Quote } from '@/lib/quotes';
import { calculateWPM, calculateAccuracy } from '@/lib/wpm';
import { submitSession } from '@/lib/supabase';

export default function Home() {
  const [quote] = useState<Quote>(() => getRandomQuote());
  const [sessionResult, setSessionResult] = useState<SessionResult | null>(null);
  const [dbStatus, setDbStatus] = useState<'submitting' | 'saved' | 'error'>('submitting');

  const handleComplete = useCallback(
    async (
      keystrokeBuffer: KeystrokeEvent[],
      charStates: CharState[],
      elapsedMs: number
    ) => {
      const wpm = calculateWPM(quote.text.length, elapsedMs);
      const accuracy = calculateAccuracy(charStates, quote.text.length);

      const result: SessionResult = {
        wpm,
        accuracy,
        rawData: keystrokeBuffer,
        totalTimeMs: elapsedMs,
        quoteText: quote.text,
      };

      setSessionResult(result);
      setDbStatus('submitting');

      try {
        await submitSession(wpm, accuracy, keystrokeBuffer);
        setDbStatus('saved');
      } catch (err) {
        console.error('Failed to submit session:', err);
        setDbStatus('error');
      }
    },
    [quote]
  );

  const handleRestart = () => {
    window.location.reload();
  };

  return (
    <main className="min-h-screen bg-bg flex items-center justify-center p-8">
      <div className="w-full max-w-3xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-primary font-bold text-2xl tracking-widest mb-1">typeracer</h1>
          <p className="text-dim text-sm">keystroke dynamics capture</p>
        </div>

        {sessionResult === null ? (
          <TypingTest quote={quote} onComplete={handleComplete} />
        ) : (
          <Summary result={sessionResult} dbStatus={dbStatus} onRestart={handleRestart} />
        )}
      </div>
    </main>
  );
}
