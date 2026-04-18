export interface KeystrokeEvent {
  key: string;
  type: 'keydown' | 'keyup';
  timestamp: number; // ms relative to session start
}

export type CharState = 'untyped' | 'correct' | 'incorrect';

/** 15 features; times in microseconds (matches capture). */
export interface KeystrokeFeatureRow {
  mean_hold: number;
  std_hold: number;
  mean_flight: number;
  std_flight: number;
  keystrokes: number;
  hold_e: number;
  hold_t: number;
  hold_a: number;
  hold_o: number;
  hold_i: number;
  digraph_ti: number;
  digraph_ie: number;
  digraph_oa: number;
  digraph_an: number;
  digraph_nl: number;
}

export interface SessionResult {
  wpm: number;
  accuracy: number;
  rawData: KeystrokeEvent[];
  totalTimeMs: number;
  quoteText: string;
  featureWindows: KeystrokeFeatureRow[];
}
