'use client';

import { useState, useCallback, useEffect } from 'react';
import TypingTest from '@/components/TypingTest';
import Summary from '@/components/Summary';
import { KeystrokeEvent, CharState, SessionResult } from '@/types';
import { getRandomQuote, Quote } from '@/lib/quotes';
import { calculateWPM, calculateAccuracy } from '@/lib/wpm';
import { computeFeatureWindows } from '@/lib/keystrokeFeatures';

export default function Home() {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [participantIdInput, setParticipantIdInput] = useState('');
  const [participantId, setParticipantId] = useState<string | null>(null);
  const [sessionResult, setSessionResult] = useState<SessionResult | null>(null);
  const [dbStatus, setDbStatus] = useState<'submitting' | 'saved' | 'error' | 'skipped'>(
    'submitting'
  );
  const [dbMessage, setDbMessage] = useState<string | null>(null);

  useEffect(() => {
    setQuote(getRandomQuote());
  }, []);

  const handleStartSession = () => {
    if (participantIdInput.trim()) {
      setParticipantId(participantIdInput.trim());
    }
  };

  const handleComplete = useCallback(
    async (
      keystrokeBuffer: KeystrokeEvent[],
      charStates: CharState[],
      elapsedMs: number
    ) => {
      if (!quote || !participantId) return;

      const wpm = calculateWPM(quote.text.length, elapsedMs);
      const accuracy = calculateAccuracy(charStates, quote.text.length);
      const featureWindows = computeFeatureWindows(keystrokeBuffer);

      const result: SessionResult = {
        wpm,
        accuracy,
        rawData: keystrokeBuffer,
        totalTimeMs: elapsedMs,
        quoteText: quote.text,
        featureWindows,
      };
      setSessionResult(result);
      setDbStatus('submitting');

      try {
        const res = await fetch('/api/session-features', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rows: featureWindows,
            participantId,
            wpm,
            accuracy,
            elapsedMs,
            quoteText: quote.text,
          }),
        });

        const data = (await res.json()) as {
          ok?: boolean;
          skipped?: boolean;
          sessionId?: string;
          rowsInserted?: number;
          message?: string;
          error?: string;
        };

        if (!res.ok) throw new Error(data.error || 'session-features API failed');

        if (data.skipped) {
          setDbStatus('skipped');
          setDbMessage(data.message ?? 'No feature windows to save.');
        } else {
          setDbStatus('saved');
          setDbMessage(
            `Session saved (${data.rowsInserted ?? featureWindows.length} feature window${featureWindows.length === 1 ? '' : 's'})`
          );
        }
      } catch (err) {
        console.error('Failed to save session:', err);
        setDbStatus('error');
        setDbMessage(err instanceof Error ? err.message : 'Unknown error');
      }
    },
    [quote, participantId]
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

        {sessionResult !== null ? (
          <Summary
            result={sessionResult}
            dbStatus={dbStatus}
            dbMessage={dbMessage}
            onRestart={handleRestart}
          />
        ) : participantId === null ? (
          <div className="bg-surface rounded-lg p-8">
            <p className="text-dim text-sm uppercase tracking-widest mb-4 text-center">
              participant id
            </p>
            <div className="flex gap-3">
              <input
                type="text"
                value={participantIdInput}
                onChange={(e) => setParticipantIdInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleStartSession()}
                placeholder="enter your id..."
                className="flex-1 bg-bg border border-surface text-text px-4 py-2 rounded-lg focus:outline-none focus:border-primary"
                autoFocus
              />
              <button
                onClick={handleStartSession}
                disabled={!participantIdInput.trim()}
                className="bg-primary text-bg font-bold px-6 py-2 rounded-lg hover:opacity-90 disabled:opacity-40 transition-opacity"
              >
                start
              </button>
            </div>
          </div>
        ) : quote ? (
          <TypingTest quote={quote} onComplete={handleComplete} />
        ) : (
          <div className="bg-surface rounded-lg p-12 min-h-[120px] animate-pulse" aria-hidden />
        )}
      </div>
    </main>
  );
}
