import type { TimeFormat } from '../types';

export function pad2(value: number): string {
  return String(Math.floor(Math.max(0, value))).padStart(2, '0');
}

export function formatClockParts(
  date: Date,
  format: TimeFormat
): { time: string; period: string | null } {
  const rawHours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();

  if (format === '12h') {
    const period = rawHours >= 12 ? 'PM' : 'AM';
    const hours12 = rawHours % 12 || 12;
    return {
      time: `${pad2(hours12)}:${pad2(minutes)}:${pad2(seconds)}`,
      period,
    };
  }

  return {
    time: `${pad2(rawHours)}:${pad2(minutes)}:${pad2(seconds)}`,
    period: null,
  };
}

export function formatDateLine(date: Date): { weekday: string; fullDate: string } {
  const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'long' }).format(date);
  const fullDate = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
  return { weekday, fullDate };
}

export function formatStopwatchParts(elapsedMs: number): {
  main: string;
  centiseconds: string;
  hours: number;
} {
  const safeMs = Math.max(0, Math.floor(elapsedMs));
  const totalSeconds = Math.floor(safeMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const centiseconds = Math.floor((safeMs % 1000) / 10);

  return {
    main: `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`,
    centiseconds: pad2(centiseconds),
    hours,
  };
}

export function formatStopwatchCompact(elapsedMs: number): string {
  const { main, centiseconds, hours } = formatStopwatchParts(elapsedMs);
  if (hours > 0) {
    return `${main}.${centiseconds}`;
  }
  return `${main.slice(3)}.${centiseconds}`;
}

export function splitDurationMs(totalMs: number): {
  hours: number;
  minutes: number;
  seconds: number;
} {
  const totalSeconds = Math.max(0, Math.ceil(totalMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { hours, minutes, seconds };
}

export function formatCountdown(remainingMs: number): string {
  const { hours, minutes, seconds } = splitDurationMs(remainingMs);
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
  }
  if (sharedAudioContext.state === 'suspended') {
    void sharedAudioContext.resume().catch(() => {});
  }
  return sharedAudioContext;
}

/**
 * Plays a gentle 3-note harmonic chime using the Web Audio API.
 */
export function playCompletionChime(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5

    notes.forEach((frequency, idx) => {
      const start = now + idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.15);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 1.2);
    });
  } catch {
    // Ignore audio errors on restricted playback contexts
  }
}

export function primeAudioContext(): void {
  try {
    getAudioContext();
  } catch {
    // Ignore audio initialization failures
  }
}
