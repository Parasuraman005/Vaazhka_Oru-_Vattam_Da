import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { ClockPage } from './components/ClockPage';
import { StopwatchPage } from './components/StopwatchPage';
import { TimerPage } from './components/TimerPage';
import type { LapEntry, RouteId, ThemeMode, TimeFormat } from './types';
import { formatCountdown, playCompletionChime, primeAudioContext } from './utils/time';

const ROUTE_STORAGE_KEY = 'clock-app-theme';
const FORMAT_STORAGE_KEY = 'clock-app-time-format';
const SOUND_STORAGE_KEY = 'clock-app-timer-sound';

function parseHashRoute(): RouteId {
  if (typeof window === 'undefined') return 'clock';
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'stopwatch' || hash === 'timer' || hash === 'clock') {
    return hash;
  }
  return 'clock';
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(ROUTE_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function getInitialTimeFormat(): TimeFormat {
  if (typeof window === 'undefined') return '12h';
  try {
    const saved = window.localStorage.getItem(FORMAT_STORAGE_KEY);
    if (saved === '12h' || saved === '24h') return saved;
  } catch {
    // ignore storage errors
  }
  return '12h';
}

function getInitialSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
    if (saved === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<RouteId>(parseHashRoute);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [timeFormat, setTimeFormat] = useState<TimeFormat>(getInitialTimeFormat);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(getInitialSoundEnabled);

  // Stopwatch state (keeps accurate time across page switches)
  const [stopwatchRunning, setStopwatchRunning] = useState(false);
  const [stopwatchElapsedMs, setStopwatchElapsedMs] = useState(0);
  const [laps, setLaps] = useState<LapEntry[]>([]);
  const swStartPerfRef = useRef<number>(0);
  const swBaseElapsedRef = useRef<number>(0);
  const lapIdRef = useRef<number>(1);

  // Countdown timer state (keeps accurate time across page switches)
  const [durationHours, setDurationHours] = useState(0);
  const [durationMinutes, setDurationMinutes] = useState(5);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [timerTotalMs, setTimerTotalMs] = useState(5 * 60 * 1000);
  const [timerRemainingMs, setTimerRemainingMs] = useState(5 * 60 * 1000);
  const [timerStatus, setTimerStatus] = useState<'idle' | 'running' | 'paused' | 'completed'>('idle');
  const timerEndAtRef = useRef<number>(0);
  const soundEnabledRef = useRef<boolean>(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Apply and persist theme
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(ROUTE_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Persist time format
  useEffect(() => {
    try {
      window.localStorage.setItem(FORMAT_STORAGE_KEY, timeFormat);
    } catch {
      // ignore storage errors
    }
  }, [timeFormat]);

  // Persist sound preference
  useEffect(() => {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch {
      // ignore storage errors
    }
  }, [soundEnabled]);

  // Sync route with browser hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      setActiveRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = useCallback((route: RouteId) => {
    setActiveRoute(route);
    if (window.location.hash !== `#${route}`) {
      window.history.pushState(null, '', `#${route}`);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Stopwatch precision loop
  useEffect(() => {
    if (!stopwatchRunning) return;

    let frameId = 0;
    const tick = () => {
      const currentElapsed = swBaseElapsedRef.current + (performance.now() - swStartPerfRef.current);
      setStopwatchElapsedMs(currentElapsed);
      frameId = window.requestAnimationFrame(tick);
    };
    frameId = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(frameId);
  }, [stopwatchRunning]);

  // Countdown timer precision loop (+ interval fallback for background tabs)
  useEffect(() => {
    if (timerStatus !== 'running') return;

    let finished = false;
    let frameId = 0;

    const checkRemaining = () => {
      if (finished) return;
      const remaining = Math.max(0, timerEndAtRef.current - Date.now());
      setTimerRemainingMs(remaining);

      if (remaining <= 0) {
        finished = true;
        setTimerStatus('completed');
        if (soundEnabledRef.current) {
          playCompletionChime();
        }
        return;
      }
      frameId = window.requestAnimationFrame(checkRemaining);
    };

    frameId = window.requestAnimationFrame(checkRemaining);

    const intervalId = window.setInterval(() => {
      if (finished) return;
      const remaining = Math.max(0, timerEndAtRef.current - Date.now());
      if (remaining <= 0) {
        finished = true;
        setTimerRemainingMs(0);
        setTimerStatus('completed');
        if (soundEnabledRef.current) {
          playCompletionChime();
        }
      }
    }, 250);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearInterval(intervalId);
    };
  }, [timerStatus]);

  // Dynamic page title
  useEffect(() => {
    if (timerStatus === 'running') {
      document.title = `${formatCountdown(timerRemainingMs)} · Timer`;
      return;
    }
    if (timerStatus === 'completed') {
      document.title = 'Time is up · Timer';
      return;
    }
    const labels: Record<RouteId, string> = {
      clock: 'Clock',
      stopwatch: 'Stopwatch',
      timer: 'Timer',
    };
    document.title = labels[activeRoute];
  }, [activeRoute, timerRemainingMs, timerStatus]);

  // Stopwatch handlers
  const handleStopwatchStartPause = useCallback(() => {
    setStopwatchRunning((prev) => {
      if (!prev) {
        swStartPerfRef.current = performance.now();
        return true;
      }
      const frozen = swBaseElapsedRef.current + (performance.now() - swStartPerfRef.current);
      swBaseElapsedRef.current = frozen;
      setStopwatchElapsedMs(frozen);
      return false;
    });
  }, []);

  const handleStopwatchReset = useCallback(() => {
    setStopwatchRunning(false);
    swBaseElapsedRef.current = 0;
    swStartPerfRef.current = 0;
    setStopwatchElapsedMs(0);
    setLaps([]);
  }, []);

  const handleStopwatchLap = useCallback(() => {
    if (!stopwatchRunning) return;
    const totalMs = swBaseElapsedRef.current + (performance.now() - swStartPerfRef.current);
    setStopwatchElapsedMs(totalMs);
    setLaps((prev) => {
      const previousTotal = prev.length > 0 ? prev[0].totalMs : 0;
      const newLap: LapEntry = {
        id: lapIdRef.current++,
        lapNumber: prev.length + 1,
        splitMs: Math.max(0, totalMs - previousTotal),
        totalMs,
      };
      return [newLap, ...prev];
    });
  }, [stopwatchRunning]);

  // Timer handlers
  const handleTimerDurationChange = useCallback(
    (hours: number, minutes: number, seconds: number) => {
      setDurationHours(hours);
      setDurationMinutes(minutes);
      setDurationSeconds(seconds);
      const totalMs = (hours * 3600 + minutes * 60 + seconds) * 1000;
      setTimerTotalMs(totalMs);
      setTimerRemainingMs(totalMs);
    },
    []
  );

  const handleApplyPreset = useCallback((totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    setDurationHours(h);
    setDurationMinutes(m);
    setDurationSeconds(s);
    const totalMs = totalSeconds * 1000;
    setTimerTotalMs(totalMs);
    setTimerRemainingMs(totalMs);
  }, []);

  const handleTimerStart = useCallback(() => {
    const totalMs = (durationHours * 3600 + durationMinutes * 60 + durationSeconds) * 1000;
    if (totalMs <= 0) return;
    primeAudioContext();
    setTimerTotalMs(totalMs);
    setTimerRemainingMs(totalMs);
    timerEndAtRef.current = Date.now() + totalMs;
    setTimerStatus('running');
  }, [durationHours, durationMinutes, durationSeconds]);

  const handleTimerPause = useCallback(() => {
    const remaining = Math.max(0, timerEndAtRef.current - Date.now());
    setTimerRemainingMs(remaining);
    setTimerStatus('paused');
  }, []);

  const handleTimerResume = useCallback(() => {
    if (timerRemainingMs <= 0) return;
    primeAudioContext();
    timerEndAtRef.current = Date.now() + timerRemainingMs;
    setTimerStatus('running');
  }, [timerRemainingMs]);

  const handleTimerReset = useCallback(() => {
    const totalMs = (durationHours * 3600 + durationMinutes * 60 + durationSeconds) * 1000;
    setTimerStatus('idle');
    setTimerTotalMs(totalMs);
    setTimerRemainingMs(totalMs);
  }, [durationHours, durationMinutes, durationSeconds]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) primeAudioContext();
      return next;
    });
  }, []);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#F6F7F9] text-[#111318] transition-colors duration-200 dark:bg-[#0B0D11] dark:text-[#F2F4F7]">
      <Header
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        stopwatchRunning={stopwatchRunning}
        timerRunning={timerStatus === 'running'}
      />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 py-10 sm:px-8 sm:py-14">
        <div
          key={activeRoute}
          className="flex w-full flex-col items-center transition-opacity duration-200"
        >
          {activeRoute === 'clock' && (
            <ClockPage
              timeFormat={timeFormat}
              onChangeTimeFormat={setTimeFormat}
            />
          )}

          {activeRoute === 'stopwatch' && (
            <StopwatchPage
              elapsedMs={stopwatchElapsedMs}
              running={stopwatchRunning}
              laps={laps}
              onStartPause={handleStopwatchStartPause}
              onReset={handleStopwatchReset}
              onLap={handleStopwatchLap}
            />
          )}

          {activeRoute === 'timer' && (
            <TimerPage
              durationHours={durationHours}
              durationMinutes={durationMinutes}
              durationSeconds={durationSeconds}
              totalDurationMs={timerTotalMs}
              remainingMs={timerRemainingMs}
              status={timerStatus}
              soundEnabled={soundEnabled}
              onChangeDuration={handleTimerDurationChange}
              onApplyPreset={handleApplyPreset}
              onStart={handleTimerStart}
              onPause={handleTimerPause}
              onResume={handleTimerResume}
              onReset={handleTimerReset}
              onToggleSound={handleToggleSound}
            />
          )}
        </div>
      </main>
    </div>
  );
}
