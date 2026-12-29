export type RouteId = 'clock' | 'stopwatch' | 'timer';

export type TimeFormat = '12h' | '24h';

export type ThemeMode = 'light' | 'dark';

export interface LapEntry {
  id: number;
  lapNumber: number;
  splitMs: number;
  totalMs: number;
}
