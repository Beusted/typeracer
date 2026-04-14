'use client';

import { useRef, useEffect } from 'react';
import { useKeystrokeCapture } from '@/hooks/useKeystrokeCapture';
import { KeystrokeEvent, CharState } from '@/types';

interface TypingTestProps {
  quote: { text: string; author: string };
  onComplete: (
    keystrokeBuffer: KeystrokeEvent[],
    charStates: CharState[],
    elapsedMs: number
  ) => void;
}

export default function TypingTest({ quote, onComplete }: TypingTestProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { charStates, cursorPosition, isStarted, handleKeyDown, handleKeyUp } =
    useKeystrokeCapture({ quote: quote.text, onComplete });

  // Auto-focus on mount
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  // Re-focus on container click
  const handleContainerClick = () => {
    textareaRef.current?.focus();
  };

  const getCharClass = (state: CharState, index: number): string => {
    const isCursor = index === cursorPosition;
    const cursorClass = isCursor ? 'border-l-2 border-primary animate-pulse' : '';

    if (state === 'correct') return `text-correct ${cursorClass}`;
    if (state === 'incorrect') {
      // Space errors get background highlight
      if (quote.text[index] === ' ') return `bg-incorrect/30 text-incorrect ${cursorClass}`;
      return `text-incorrect ${cursorClass}`;
    }
    // untyped
    if (isCursor) return `text-dim ${cursorClass}`;
    return 'text-dim';
  };

  return (
    <div
      ref={containerRef}
      onClick={handleContainerClick}
      className="relative cursor-text"
    >
      {/* Status indicator */}
      <div className="mb-4 h-5">
        {!isStarted && (
          <p className="text-dim text-sm text-center">Click here or start typing...</p>
        )}
      </div>

      {/* Quote display */}
      <div className="relative bg-surface rounded-lg p-6 font-mono text-xl leading-relaxed select-none">
        <div className="flex flex-wrap">
          {quote.text.split('').map((char, index) => (
            <span
              key={index}
              className={`relative transition-colors duration-75 ${getCharClass(charStates[index], index)}`}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
          {/* End cursor */}
          {cursorPosition === quote.text.length && (
            <span className="border-l-2 border-primary animate-pulse">&nbsp;</span>
          )}
        </div>
      </div>

      {/* Author */}
      <p className="mt-3 text-right text-dim text-sm">— {quote.author}</p>

      {/* Hidden textarea for capturing input */}
      <textarea
        ref={textareaRef}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        className="opacity-0 pointer-events-none absolute -left-full top-0 w-1 h-1"
        aria-label="Type here"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        readOnly={false}
      />
    </div>
  );
}
