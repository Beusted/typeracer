import { KeystrokeEvent, KeystrokeFeatureRow } from '@/types';

export type { KeystrokeFeatureRow };

const WINDOW_SIZE = 50;

function mean(v: number[]): number {
  if (v.length === 0) return 0;
  return v.reduce((a, b) => a + b, 0) / v.length;
}

function stddev(v: number[]): number {
  if (v.length < 2) return 0;
  const m = mean(v);
  let acc = 0;
  for (const x of v) acc += (x - m) * (x - m);
  return Math.sqrt(acc / (v.length - 1));
}

function normLetterKey(key: string): string | null {
  if (key.length !== 1) return null;
  const c = key.toLowerCase();
  return c >= 'a' && c <= 'z' ? c : null;
}

function appendLetterHold(
  w: {
    hold_e: number[];
    hold_t: number[];
    hold_a: number[];
    hold_o: number[];
    hold_i: number[];
  },
  letter: string,
  holdUs: number
) {
  if (letter === 'e') w.hold_e.push(holdUs);
  else if (letter === 't') w.hold_t.push(holdUs);
  else if (letter === 'a') w.hold_a.push(holdUs);
  else if (letter === 'o') w.hold_o.push(holdUs);
  else if (letter === 'i') w.hold_i.push(holdUs);
}

function appendDigraph(
  w: {
    digraph_ti: number[];
    digraph_ie: number[];
    digraph_oa: number[];
    digraph_an: number[];
    digraph_nl: number[];
  },
  prev: string,
  cur: string,
  ddUs: number
) {
  if (prev === 't' && cur === 'i') w.digraph_ti.push(ddUs);
  else if (prev === 'i' && cur === 'e') w.digraph_ie.push(ddUs);
  else if (prev === 'o' && cur === 'a') w.digraph_oa.push(ddUs);
  else if (prev === 'a' && cur === 'n') w.digraph_an.push(ddUs);
  else if (prev === 'n' && cur === 'l') w.digraph_nl.push(ddUs);
}

function emptyWindow() {
  return {
    hold_times: [] as number[],
    flight_times: [] as number[],
    hold_e: [] as number[],
    hold_t: [] as number[],
    hold_a: [] as number[],
    hold_o: [] as number[],
    hold_i: [] as number[],
    digraph_ti: [] as number[],
    digraph_ie: [] as number[],
    digraph_oa: [] as number[],
    digraph_an: [] as number[],
    digraph_nl: [] as number[],
    keystrokes: 0,
  };
}

function finalizeWindow(w: ReturnType<typeof emptyWindow>): KeystrokeFeatureRow {
  return {
    mean_hold: mean(w.hold_times),
    std_hold: stddev(w.hold_times),
    mean_flight: mean(w.flight_times),
    std_flight: stddev(w.flight_times),
    keystrokes: w.keystrokes,
    hold_e: mean(w.hold_e),
    hold_t: mean(w.hold_t),
    hold_a: mean(w.hold_a),
    hold_o: mean(w.hold_o),
    hold_i: mean(w.hold_i),
    digraph_ti: mean(w.digraph_ti),
    digraph_ie: mean(w.digraph_ie),
    digraph_oa: mean(w.digraph_oa),
    digraph_an: mean(w.digraph_an),
    digraph_nl: mean(w.digraph_nl),
  };
}

/**
 * Computes 50-keystroke feature windows from raw browser events.
 * Remainder after the last full window is dropped (matches capture when keystrokes < 50).
 * Durations are converted ms → µs to align with keyboard_capture.cpp.
 */
export function computeFeatureWindows(events: KeystrokeEvent[]): KeystrokeFeatureRow[] {
  const sorted = [...events].sort((a, b) => a.timestamp - b.timestamp);

  const pending = new Map<string, number[]>();
  const pushDown = (key: string, t: number) => {
    const stack = pending.get(key) ?? [];
    stack.push(t);
    pending.set(key, stack);
  };
  const popDown = (key: string): number | undefined => {
    const stack = pending.get(key);
    if (!stack || stack.length === 0) return undefined;
    const t = stack.pop()!;
    if (stack.length === 0) pending.delete(key);
    else pending.set(key, stack);
    return t;
  };

  let window = emptyWindow();
  const rows: KeystrokeFeatureRow[] = [];

  let lastKeyUp: number | null = null;
  let hasLastKeyUp = false;
  let lastKeydownTime: number | null = null;
  let lastKeydownLetter: string | null = null;
  let hasLastKeydown = false;

  for (const ev of sorted) {
    if (ev.type === 'keydown') {
      if (hasLastKeydown && lastKeydownTime !== null) {
        const ddUs = (ev.timestamp - lastKeydownTime) * 1000;
        const curLetter = normLetterKey(ev.key);
        if (curLetter && lastKeydownLetter) {
          appendDigraph(window, lastKeydownLetter, curLetter, ddUs);
        }
      }

      window.keystrokes++;
      pushDown(ev.key, ev.timestamp);

      if (hasLastKeyUp && lastKeyUp !== null) {
        const flightMs = ev.timestamp - lastKeyUp;
        window.flight_times.push(flightMs * 1000);
      }

      lastKeydownLetter = normLetterKey(ev.key);
      lastKeydownTime = ev.timestamp;
      hasLastKeydown = true;

      if (window.keystrokes >= WINDOW_SIZE) {
        rows.push(finalizeWindow(window));
        window = emptyWindow();
      }
    } else if (ev.type === 'keyup') {
      const down = popDown(ev.key);
      if (down !== undefined) {
        const holdMs = ev.timestamp - down;
        const holdUs = holdMs * 1000;
        window.hold_times.push(holdUs);
        const letter = normLetterKey(ev.key);
        if (letter) appendLetterHold(window, letter, holdUs);
      }
      lastKeyUp = ev.timestamp;
      hasLastKeyUp = true;
    }
  }

  return rows;
}
