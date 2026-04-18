import { useState, useRef, useCallback } from 'react';
import { KeystrokeEvent, CharState } from '@/types';

interface UseKeystrokeCaptureOptions {
  quote: string;
  onComplete: (
    keystrokeBuffer: KeystrokeEvent[],
    charStates: CharState[],
    elapsedMs: number
  ) => void;
}

interface UseKeystrokeCaptureReturn {
  charStates: CharState[];
  cursorPosition: number;
  isStarted: boolean;
  handleKeyDown: (e: React.KeyboardEvent) => void;
  handleKeyUp: (e: React.KeyboardEvent) => void;
}

export function useKeystrokeCapture({
  quote,
  onComplete,
}: UseKeystrokeCaptureOptions): UseKeystrokeCaptureReturn {
  const [charStates, setCharStates] = useState<CharState[]>(
    () => Array(quote.length).fill('untyped')
  );
  const [cursorPosition, setCursorPosition] = useState(0);
  const [isStarted, setIsStarted] = useState(false);

  const keystrokeBufferRef = useRef<KeystrokeEvent[]>([]);
  const startTimeRef = useRef<number>(0);
  const cursorRef = useRef(0);
  const charStatesRef = useRef<CharState[]>(Array(quote.length).fill('untyped'));
  const isCompleteRef = useRef(false);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Ignore Tab to prevent focus trap
      if (e.key === 'Tab') {
        e.preventDefault();
        return;
      }

      if (e.repeat) return;

      // Guard against double-fire after completion
      if (isCompleteRef.current) return;

      // Start timer on first keydown
      if (startTimeRef.current === 0) {
        startTimeRef.current = performance.now();
        setIsStarted(true);
      }

      const timestamp = performance.now() - startTimeRef.current;

      // Record keydown event
      keystrokeBufferRef.current.push({
        key: e.key,
        type: 'keydown',
        timestamp,
      });

      const currentPos = cursorRef.current;

      if (e.key === 'Backspace') {
        if (currentPos > 0) {
          const newPos = currentPos - 1;
          const newStates = [...charStatesRef.current];
          newStates[newPos] = 'untyped';
          charStatesRef.current = newStates;
          cursorRef.current = newPos;
          setCharStates([...newStates]);
          setCursorPosition(newPos);
        }
        return;
      }

      // Only handle printable characters
      if (e.key.length !== 1) return;

      if (currentPos >= quote.length) return;

      const isCorrect = e.key === quote[currentPos];
      const newStates = [...charStatesRef.current];
      newStates[currentPos] = isCorrect ? 'correct' : 'incorrect';
      charStatesRef.current = newStates;

      const newPos = currentPos + 1;
      cursorRef.current = newPos;

      setCharStates([...newStates]);
      setCursorPosition(newPos);

      if (newPos === quote.length) {
        isCompleteRef.current = true;
        const elapsedMs = performance.now() - startTimeRef.current;
        const buffer = [...keystrokeBufferRef.current];
        const states = [...charStatesRef.current];
        setTimeout(() => {
          onComplete(buffer, states, elapsedMs);
        }, 0);
      }
    },
    [quote, onComplete]
  );

  const handleKeyUp = useCallback(
    (e: React.KeyboardEvent) => {
      if (isCompleteRef.current) return;
      if (startTimeRef.current === 0) return;

      const timestamp = performance.now() - startTimeRef.current;
      keystrokeBufferRef.current.push({
        key: e.key,
        type: 'keyup',
        timestamp,
      });
    },
    []
  );

  return {
    charStates,
    cursorPosition,
    isStarted,
    handleKeyDown,
    handleKeyUp,
  };
}
