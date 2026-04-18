'use client';

import { SessionResult } from '@/types';

interface SummaryProps {
  result: SessionResult;
  dbStatus: 'submitting' | 'saved' | 'error' | 'skipped';
  dbMessage: string | null;
  onRestart: () => void;
}

export default function Summary({ result, dbStatus, dbMessage, onRestart }: SummaryProps) {
  const timeSeconds = (result.totalTimeMs / 1000).toFixed(1);
  const previewEvents = result.rawData.slice(0, 10);

  const statusConfig = {
    submitting: { text: 'Saving to database...', color: 'text-dim' },
    saved: { text: 'Saved to database', color: 'text-correct' },
    error: { text: 'Failed to save to database', color: 'text-incorrect' },
    skipped: { text: 'Session skipped — not enough keystrokes for a feature window', color: 'text-dim' },
  };

  const status = statusConfig[dbStatus];

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-surface rounded-lg p-6 text-center">
          <p className="text-dim text-sm uppercase tracking-widest mb-2">WPM</p>
          <p className="text-primary text-5xl font-bold">{result.wpm}</p>
        </div>
        <div className="bg-surface rounded-lg p-6 text-center">
          <p className="text-dim text-sm uppercase tracking-widest mb-2">Accuracy</p>
          <p className="text-primary text-5xl font-bold">{result.accuracy}%</p>
        </div>
        <div className="bg-surface rounded-lg p-6 text-center">
          <p className="text-dim text-sm uppercase tracking-widest mb-2">Time</p>
          <p className="text-primary text-5xl font-bold">{timeSeconds}s</p>
        </div>
      </div>

      {/* DB Status */}
      <div className="text-center space-y-1">
        <span className={`text-sm ${status.color}`}>{status.text}</span>
        {dbMessage ? <p className="text-dim text-xs">{dbMessage}</p> : null}
      </div>

      {/* Keystroke Preview */}
      <div className="bg-surface rounded-lg p-4">
        <p className="text-dim text-xs uppercase tracking-widest mb-3">
          Keystroke Buffer Preview (first 10 events)
        </p>
        <pre className="text-text text-xs overflow-x-auto">
          {JSON.stringify(previewEvents, null, 2)}
        </pre>
      </div>

      <div className="bg-surface rounded-lg p-4">
        <p className="text-dim text-xs uppercase tracking-widest mb-3">
          Feature windows (50 keydowns each, µs){' '}
          <span className="text-dim normal-case">
            ({result.featureWindows.length} row{result.featureWindows.length === 1 ? '' : 's'})
          </span>
        </p>
        <pre className="text-text text-xs overflow-x-auto max-h-64">
          {JSON.stringify(result.featureWindows, null, 2)}
        </pre>
      </div>

      {/* Restart */}
      <div className="text-center">
        <button
          onClick={onRestart}
          className="bg-primary text-bg font-bold px-8 py-3 rounded-lg hover:opacity-90 transition-opacity"
        >
          try again
        </button>
      </div>
    </div>
  );
}
