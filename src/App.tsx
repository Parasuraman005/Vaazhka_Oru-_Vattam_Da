import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { ClockPage } from './components/ClockPage';
import { ClockGalleryPage } from './components/ClockGalleryPage';
import { StopwatchPage } from './components/StopwatchPage';
import { TimerPage } from './components/TimerPage';
import { SettingsPage } from './components/SettingsPage';
import { AboutPage } from './components/AboutPage';
import { CLOCK_STYLES, DEFAULT_CLOCK_STYLE } from './components/clocks/registry';
import type {
  ClockCustomization,
  ClockStyle,
  LapEntry,
  RouteId,
  ThemeMode,
  TimeFormat,
} from './types';
import { formatCountdown, playCompletionChime, primeAudioContext } from './utils/time';

const THEME_STORAGE_KEY = 'clock-app-theme';
const FORMAT_STORAGE_KEY = 'clock-app-time-format';
const SOUND_STORAGE_KEY = 'clock-app-timer-sound';
const STYLE_STORAGE_KEY = 'clock-app-style';
const SECONDS_STORAGE_KEY = 'clock-app-show-seconds';
const CUSTOM_STORAGE_KEY = 'clock-app-customization';

const DEFAULT_CUSTOMIZATION: ClockCustomization = {
  acrylicBrightness: 100,
  neonPalette: 'cyan',
  neonBrightness: 100,
  dotColor: 'emerald',
  dotBrightness: 100,
  particleColor: 'cyan',
  particleDensity: 'medium',
  gradientPreset: 'aurora',
};

const VALID_STYLES = new Set<string>(CLOCK_STYLES.map((s) => s.id));

function parseRoute(): RouteId {
  if (typeof window === 'undefined') return 'clock';
  const rawHash = window.location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\/+$/, '').toLowerCase();
  const rawPath = window.location.pathname.replace(/^\/+|\/+$/g, '').split('/')[0].toLowerCase();
  const candidate = rawHash || rawPath;

  if (
    candidate === 'clock' ||
    candidate === 'gallery' ||
    candidate === 'stopwatch' ||
    candidate === 'timer' ||
    candidate === 'settings' ||
    candidate === 'about'
  ) {
    return candidate;
  }
  if (candidate === 'clock-styles' || candidate === 'styles') return 'gallery';
  if (candidate === 'countdown') return 'timer';
  if (candidate === 'about-us') return 'about';
  return 'clock';
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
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

function getInitialClockStyle(): ClockStyle {
  if (typeof window === 'undefined') return DEFAULT_CLOCK_STYLE;
  try {
    const saved = window.localStorage.getItem(STYLE_STORAGE_KEY);
    if (saved && VALID_STYLES.has(saved)) {
      return saved as ClockStyle;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_CLOCK_STYLE;
}

function getInitialShowSeconds(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(SECONDS_STORAGE_KEY);
    if (saved === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

function getInitialCustomization(): ClockCustomization {
  if (typeof window === 'undefined') return DEFAULT_CUSTOMIZATION;
  try {
    const raw = window.localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOMIZATION;
    const parsed = JSON.parse(raw) as Partial<ClockCustomization>;
    return { ...DEFAULT_CUSTOMIZATION, ...parsed };
  } catch {
    return DEFAULT_CUSTOMIZATION;
  }
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<RouteId>(parseRoute);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [timeFormat, setTimeFormat] = useState<TimeFormat>(getInitialTimeFormat);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(getInitialSoundEnabled);
  const [clockStyle, setClockStyle] = useState<ClockStyle>(getInitialClockStyle);
  const [showSeconds, setShowSeconds] = useState<boolean>(getInitialShowSeconds);
  const [customization, setCustomization] = useState<ClockCustomization>(
    getInitialCustomization
  );

  // Background-accurate Stopwatch state
  const [stopwatchRunning, setStopwatchRunning] = useState(false);
  const [stopwatchElapsedMs, setStopwatchElapsedMs] = useState(0);
  const [laps, setLaps] = useState<LapEntry[]>([]);
  const swStartPerfRef = useRef<number>(0);
  const swBaseElapsedRef = useRef<number>(0);
  const lapIdRef = useRef<number>(1);

  // Background-accurate Countdown Timer state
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

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FORMAT_STORAGE_KEY, timeFormat);
    } catch {
      // ignore storage errors
    }
  }, [timeFormat]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch {
      // ignore storage errors
    }
  }, [soundEnabled]);

  useEffect(() => {
    document.documentElement.dataset.clockStyle = clockStyle;
    try {
      window.localStorage.setItem(STYLE_STORAGE_KEY, clockStyle);
    } catch {
      // ignore storage errors
    }
  }, [clockStyle]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SECONDS_STORAGE_KEY, String(showSeconds));
    } catch {
      // ignore storage errors
    }
  }, [showSeconds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(customization));
    } catch {
      // ignore storage errors
    }
  }, [customization]);

  useEffect(() => {
    const handleRouteChange = () => {
      setActiveRoute(parseRoute());
    };
    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('popstate', handleRouteChange);
    return () => {
      window.removeEventListener('hashchange', handleRouteChange);
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);

  const handleNavigate = useCallback((route: RouteId) => {
    setActiveRoute(route);
    const targetHash = `#${route}`;
    if (window.location.hash !== targetHash) {
      try {
        window.location.hash = targetHash;
      } catch {
        // Fallback when direct hash assignment is restricted
        try {
          window.history.pushState(null, '', targetHash);
        } catch {
          // ignore history errors inside restricted frames
        }
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleUpdateCustomization = useCallback((patch: Partial<ClockCustomization>) => {
    setCustomization((prev) => ({ ...prev, ...patch }));
  }, []);

  // Stopwatch loop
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

  // Countdown timer loop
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
        if (soundEnabledRef.current) playCompletionChime();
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
        if (soundEnabledRef.current) playCompletionChime();
      }
    }, 250);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearInterval(intervalId);
    };
  }, [timerStatus]);

  // Dynamic tab title
  useEffect(() => {
    if (timerStatus === 'running') {
      document.title = `${formatCountdown(timerRemainingMs)} · Timer · Vaazhka Oru Vattam Da`;
      return;
    }
    if (timerStatus === 'completed') {
      document.title = 'Time is up · Timer · Vaazhka Oru Vattam Da';
      return;
    }
    const labels: Record<RouteId, string> = {
      clock: 'Clock · Vaazhka Oru Vattam Da',
      gallery: 'Clock styles · Vaazhka Oru Vattam Da',
      stopwatch: 'Stopwatch · Vaazhka Oru Vattam Da',
      timer: 'Timer · Vaazhka Oru Vattam Da',
      settings: 'Settings · Vaazhka Oru Vattam Da',
      about: 'About us · Vaazhka Oru Vattam Da',
    };
    document.title = labels[activeRoute];
  }, [activeRoute, timerRemainingMs, timerStatus]);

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

  const handleResetPreferences = useCallback(() => {
    setTheme('light');
    setTimeFormat('12h');
    setSoundEnabled(true);
    setClockStyle(DEFAULT_CLOCK_STYLE);
    setShowSeconds(true);
    setCustomization(DEFAULT_CUSTOMIZATION);
    try {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
      window.localStorage.removeItem(FORMAT_STORAGE_KEY);
      window.localStorage.removeItem(SOUND_STORAGE_KEY);
      window.localStorage.removeItem(STYLE_STORAGE_KEY);
      window.localStorage.removeItem(SECONDS_STORAGE_KEY);
      window.localStorage.removeItem(CUSTOM_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <div className="flex min-h-[100dvh] flex-col overflow-x-clip bg-[#F6F7F9] text-[#111318] transition-colors duration-200 dark:bg-[#0B0D11] dark:text-[#F2F4F7]">
      <Header
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        stopwatchRunning={stopwatchRunning}
        timerRunning={timerStatus === 'running'}
      />

      <main
        className={`flex w-full flex-1 flex-col items-center ${
          activeRoute === 'gallery' || activeRoute === 'settings' || activeRoute === 'about'
            ? 'justify-start px-5 pt-20 pb-12 sm:px-8 sm:pt-20 lg:px-14 lg:pt-14 xl:px-20'
            : 'justify-center px-4 py-4 sm:px-8 sm:py-6 lg:px-12 xl:px-16'
        }`}
      >
        <div
          key={activeRoute}
          className="flex w-full flex-1 flex-col items-center transition-opacity duration-200"
        >
          {activeRoute === 'clock' && (
            <ClockPage
              clockStyle={clockStyle}
              timeFormat={timeFormat}
              onChangeTimeFormat={setTimeFormat}
              showSeconds={showSeconds}
              customization={customization}
              timerActive={timerStatus === 'running'}
            />
          )}

          {activeRoute === 'gallery' && (
            <ClockGalleryPage
              activeStyle={clockStyle}
              timeFormat={timeFormat}
              showSeconds={showSeconds}
              customization={customization}
              timerActive={timerStatus === 'running'}
              onSelectStyle={setClockStyle}
              onBackToClock={() => handleNavigate('clock')}
            />
          )}

          {activeRoute === 'stopwatch' && (
            <StopwatchPage
              clockStyle={clockStyle}
              acrylicBrightness={customization.acrylicBrightness}
              neonPalette={customization.neonPalette}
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
              clockStyle={clockStyle}
              acrylicBrightness={customization.acrylicBrightness}
              neonPalette={customization.neonPalette}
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
              onToggleSound={() => setSoundEnabled((prev) => !prev)}
            />
          )}

          {activeRoute === 'settings' && (
            <SettingsPage
              clockStyle={clockStyle}
              onChangeClockStyle={setClockStyle}
              onOpenGallery={() => handleNavigate('gallery')}
              showSeconds={showSeconds}
              onChangeShowSeconds={setShowSeconds}
              customization={customization}
              onUpdateCustomization={handleUpdateCustomization}
              theme={theme}
              onChangeTheme={setTheme}
              timeFormat={timeFormat}
              onChangeTimeFormat={setTimeFormat}
              soundEnabled={soundEnabled}
              onChangeSoundEnabled={setSoundEnabled}
              onResetPreferences={handleResetPreferences}
            />
          )}

          {activeRoute === 'about' && <AboutPage />}
        </div>
      </main>
    </div>
  );
}
