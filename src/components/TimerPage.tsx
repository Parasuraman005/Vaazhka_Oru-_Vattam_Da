import { Bell, ChevronDown, ChevronUp, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { ClockStyle, NeonPalette } from '../types';
import { formatCountdown, pad2 } from '../utils/time';
import { FlipDigitCard } from './clocks/FlipDigitCard';
import { NEON_PALETTES } from './clocks/neonPalettes';

interface TimerPageProps {
  clockStyle: ClockStyle;
  acrylicBrightness: number;
  neonPalette: NeonPalette;
  durationHours: number;
  durationMinutes: number;
  durationSeconds: number;
  totalDurationMs: number;
  remainingMs: number;
  status: 'idle' | 'running' | 'paused' | 'completed';
  soundEnabled: boolean;
  onChangeDuration: (hours: number, minutes: number, seconds: number) => void;
  onApplyPreset: (totalSeconds: number) => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onToggleSound: () => void;
}

const DIAL_CENTER = 180;
const ARC_RADIUS = 166;
const ARC_CIRCUMFERENCE = 2 * Math.PI * ARC_RADIUS;
const TICK_INDICES = Array.from({ length: 60 }, (_, i) => i);

const PRESETS: { label: string; seconds: number }[] = [
  { label: '1 min', seconds: 60 },
  { label: '5 min', seconds: 300 },
  { label: '10 min', seconds: 600 },
  { label: '15 min', seconds: 900 },
  { label: '25 min', seconds: 1500 },
  { label: '1 hr', seconds: 3600 },
];

function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

function getEndTimeLabel(remainingMs: number): string {
  const end = new Date(Date.now() + remainingMs);
  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(end);
}

export function TimerPage({
  clockStyle,
  acrylicBrightness,
  neonPalette,
  durationHours,
  durationMinutes,
  durationSeconds,
  totalDurationMs,
  remainingMs,
  status,
  soundEnabled,
  onChangeDuration,
  onApplyPreset,
  onStart,
  onPause,
  onResume,
  onReset,
  onToggleSound,
}: TimerPageProps) {
  const configuredTotalSeconds =
    durationHours * 3600 + durationMinutes * 60 + durationSeconds;

  const activeRemainingMs =
    status === 'idle' ? configuredTotalSeconds * 1000 : remainingMs;

  const formattedRemaining = formatCountdown(activeRemainingMs);
  const [hh, mm, ss] = formattedRemaining.split(':');

  const progress =
    status === 'idle'
      ? configuredTotalSeconds > 0
        ? 1
        : 0
      : totalDurationMs > 0
        ? Math.max(0, Math.min(1, remainingMs / totalDurationMs))
        : 0;

  const dashOffset = ARC_CIRCUMFERENCE * (1 - progress);
  const markerAngleRad = (progress * 360 - 90) * (Math.PI / 180);
  const markerX = DIAL_CENTER + ARC_RADIUS * Math.cos(markerAngleRad);
  const markerY = DIAL_CENTER + ARC_RADIUS * Math.sin(markerAngleRad);

  const effectiveStyle =
    clockStyle === 'acrylic' || clockStyle === 'flip' || clockStyle === 'neon'
      ? clockStyle
      : 'classic';

  const p = NEON_PALETTES[neonPalette];
  const ledOpacity = Math.min(1, Math.max(0.45, acrylicBrightness / 100));
  const glowIntensity = Math.max(0.15, (acrylicBrightness - 35) / 85);

  const handleFieldStep = (
    field: 'hours' | 'minutes' | 'seconds',
    delta: number
  ) => {
    if (field === 'hours') {
      const next = (durationHours + delta + 100) % 100;
      onChangeDuration(next, durationMinutes, durationSeconds);
    } else if (field === 'minutes') {
      const next = (durationMinutes + delta + 60) % 60;
      onChangeDuration(durationHours, next, durationSeconds);
    } else {
      const next = (durationSeconds + delta + 60) % 60;
      onChangeDuration(durationHours, durationMinutes, next);
    }
  };

  const handleFieldInput = (
    field: 'hours' | 'minutes' | 'seconds',
    raw: string
  ) => {
    const parsed = raw === '' ? 0 : parseInt(raw, 10);
    if (field === 'hours') {
      onChangeDuration(clamp(parsed, 0, 99), durationMinutes, durationSeconds);
    } else if (field === 'minutes') {
      onChangeDuration(durationHours, clamp(parsed, 0, 59), durationSeconds);
    } else {
      onChangeDuration(durationHours, durationMinutes, clamp(parsed, 0, 59));
    }
  };

  const controlsPanel = (alignStart: boolean) => (
    <div
      className={`flex w-full flex-col ${
        alignStart
          ? 'items-center text-center lg:items-start lg:text-left'
          : 'items-center text-center'
      }`}
    >
      {status === 'idle' ? (
        <div
          role="group"
          aria-label="Set countdown duration"
          className={`flex items-center gap-1 sm:gap-2 ${
            alignStart ? 'justify-center lg:justify-start' : 'justify-center'
          }`}
        >
          {(
            [
              { key: 'hours', label: 'Hours', value: durationHours, max: 99 },
              { key: 'minutes', label: 'Minutes', value: durationMinutes, max: 59 },
              { key: 'seconds', label: 'Seconds', value: durationSeconds, max: 59 },
            ] as const
          ).map((field, index) => (
            <div key={field.key} className="flex items-center">
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={`tabular-time mx-1 -mt-5 font-normal text-[#8F96A3] sm:mx-1.5 dark:text-[#5C6373] ${
                    alignStart
                      ? 'text-[clamp(1.8rem,5vw,3.1rem)]'
                      : 'text-[clamp(1.4rem,3vw,2.1rem)]'
                  }`}
                >
                  :
                </span>
              )}
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  aria-label={`Increase ${field.label.toLowerCase()}`}
                  onClick={() => handleFieldStep(field.key, 1)}
                  className="flex h-8 w-14 items-center justify-center rounded-md text-[#7A818F] transition-colors hover:bg-[#ECEEF2] hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-[#D93829] dark:text-[#7D8494] dark:hover:bg-[#1B1F27] dark:hover:text-[#F2F4F7] dark:focus-visible:outline-[#F05242]"
                >
                  <ChevronUp className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={field.max}
                  aria-label={field.label}
                  value={pad2(field.value)}
                  onChange={(e) => handleFieldInput(field.key, e.target.value)}
                  className={`tabular-time rounded-lg border border-transparent bg-transparent py-1 text-center leading-none font-medium tracking-[-0.03em] text-[#111318] transition-colors hover:border-[#E2E5EA] hover:bg-white focus:border-[#D93829] focus:bg-white focus:outline-none dark:text-[#F2F4F7] dark:hover:border-[#262B35] dark:hover:bg-[#14161B] dark:focus:border-[#F05242] dark:focus:bg-[#14161B] ${
                    alignStart
                      ? 'w-[4.5rem] text-[clamp(2.2rem,5.5vw,3.75rem)] sm:w-[6rem]'
                      : 'w-[3.8rem] text-[clamp(1.6rem,3.6vw,2.4rem)] sm:w-[4.7rem]'
                  }`}
                />
                <button
                  type="button"
                  aria-label={`Decrease ${field.label.toLowerCase()}`}
                  onClick={() => handleFieldStep(field.key, -1)}
                  className="flex h-8 w-14 items-center justify-center rounded-md text-[#7A818F] transition-colors hover:bg-[#ECEEF2] hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-[#D93829] dark:text-[#7D8494] dark:hover:bg-[#1B1F27] dark:hover:text-[#F2F4F7] dark:focus-visible:outline-[#F05242]"
                >
                  <ChevronDown className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <span className="mt-1 text-[12px] text-[#5B616E] dark:text-[#959CA8]">
                  {field.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className={`flex flex-col ${
            alignStart ? 'items-center lg:items-start' : 'items-center'
          }`}
        >
          {effectiveStyle === 'classic' && (
            <span
              aria-live="off"
              className={`tabular-time text-[clamp(2.8rem,min(8.5vw,9.5dvh),5.75rem)] leading-none font-medium tracking-[-0.035em] ${
                status === 'completed'
                  ? 'text-[#D93829] dark:text-[#F05242]'
                  : 'text-[#111318] dark:text-[#F2F4F7]'
              }`}
            >
              {formatCountdown(remainingMs)}
            </span>
          )}
          <p className="mt-2.5 text-[14px] text-[#5B616E] sm:text-[15px] dark:text-[#959CA8]">
            {status === 'completed'
              ? 'Time is up'
              : status === 'running'
                ? `${formatCountdown(totalDurationMs)} total · Ends at ${getEndTimeLabel(remainingMs)}`
                : `${formatCountdown(totalDurationMs)} total · Paused`}
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div
        className={`mt-6 flex flex-wrap items-center gap-3 ${
          alignStart ? 'justify-center lg:justify-start' : 'justify-center'
        }`}
      >
        {status === 'idle' && (
          <button
            type="button"
            onClick={onStart}
            disabled={configuredTotalSeconds === 0}
            className="inline-flex h-12 min-w-[136px] items-center justify-center gap-2 rounded-lg bg-[#111318] px-7 text-[15px] font-medium whitespace-nowrap shrink-0 text-white transition-all duration-150 hover:bg-[#262A34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#F2F4F7] dark:text-[#0B0D11] dark:hover:bg-[#DCE0E8] dark:focus-visible:outline-[#F05242]"
          >
            <Play className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <span>Start</span>
          </button>
        )}

        {status === 'running' && (
          <button
            type="button"
            onClick={onPause}
            className="inline-flex h-12 min-w-[136px] items-center justify-center gap-2 rounded-lg bg-[#D93829] px-7 text-[15px] font-medium whitespace-nowrap shrink-0 text-white transition-all duration-150 hover:bg-[#C22F21] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] dark:bg-[#F05242] dark:text-[#0B0D11] dark:hover:bg-[#E04637] dark:focus-visible:outline-[#F05242]"
          >
            <Pause className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <span>Pause</span>
          </button>
        )}

        {status === 'paused' && (
          <button
            type="button"
            onClick={onResume}
            className="inline-flex h-12 min-w-[136px] items-center justify-center gap-2 rounded-lg bg-[#111318] px-7 text-[15px] font-medium whitespace-nowrap shrink-0 text-white transition-all duration-150 hover:bg-[#262A34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] dark:bg-[#F2F4F7] dark:text-[#0B0D11] dark:hover:bg-[#DCE0E8] dark:focus-visible:outline-[#F05242]"
          >
            <Play className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <span>Resume</span>
          </button>
        )}

        {status === 'completed' && (
          <button
            type="button"
            onClick={onStart}
            className="inline-flex h-12 min-w-[136px] items-center justify-center gap-2 rounded-lg bg-[#111318] px-7 text-[15px] font-medium whitespace-nowrap shrink-0 text-white transition-all duration-150 hover:bg-[#262A34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] dark:bg-[#F2F4F7] dark:text-[#0B0D11] dark:hover:bg-[#DCE0E8] dark:focus-visible:outline-[#F05242]"
          >
            <Play className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <span>Restart</span>
          </button>
        )}

        <button
          type="button"
          onClick={onReset}
          disabled={status === 'idle' && configuredTotalSeconds === 0}
          className="inline-flex h-12 min-w-[112px] items-center justify-center gap-2 rounded-lg border border-[#E2E5EA] bg-white px-5 text-[15px] font-medium whitespace-nowrap shrink-0 text-[#111318] transition-colors duration-150 hover:bg-[#EEF0F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white dark:border-[#262B35] dark:bg-[#14161B] dark:text-[#F2F4F7] dark:hover:bg-[#1D2129] dark:focus-visible:outline-[#F05242] dark:disabled:hover:bg-[#14161B]"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Reset</span>
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
          aria-pressed={soundEnabled}
          className="inline-flex h-12 min-w-[48px] items-center justify-center gap-2 rounded-lg border border-[#E2E5EA] bg-white px-3.5 text-[13px] font-medium whitespace-nowrap shrink-0 text-[#5B616E] transition-colors duration-150 hover:bg-[#EEF0F3] hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] dark:border-[#262B35] dark:bg-[#14161B] dark:text-[#959CA8] dark:hover:bg-[#1D2129] dark:hover:text-[#F2F4F7] dark:focus-visible:outline-[#F05242]"
        >
          {soundEnabled ? (
            <Volume2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Quick Preset Durations */}
      {status === 'idle' && (
        <div
          className={`mt-7 w-full border-t border-[#E2E5EA] pt-5 dark:border-[#22262F] ${
            alignStart ? 'max-w-md lg:max-w-lg' : 'max-w-xl'
          }`}
        >
          <p className="mb-3 text-[12px] font-medium text-[#5B616E] dark:text-[#959CA8]">
            Quick presets
          </p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {PRESETS.map((preset) => {
              const isSelected = configuredTotalSeconds === preset.seconds;
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onApplyPreset(preset.seconds)}
                  className={`h-9 rounded-md border text-[13px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] dark:focus-visible:outline-[#F05242] ${
                    isSelected
                      ? 'border-[#111318] bg-[#111318] text-white dark:border-[#F2F4F7] dark:bg-[#F2F4F7] dark:text-[#0B0D11]'
                      : 'border-[#E2E5EA] bg-white text-[#2A2F3A] hover:border-[#C3C8D1] hover:bg-[#EEF0F3] dark:border-[#262B35] dark:bg-[#14161B] dark:text-[#D1D6DF] dark:hover:border-[#3A4150] dark:hover:bg-[#1D2129]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <section
      aria-label="Countdown timer"
      className="flex min-h-[calc(100dvh-2.5rem)] w-full flex-col items-center justify-center sm:min-h-[calc(100dvh-3rem)]"
    >
      <div key={clockStyle} className="digit-enter flex w-full flex-col items-center justify-center">
        {/* CLASSIC DIAL TIMER */}
        {effectiveStyle === 'classic' && (
          <div className="flex w-full flex-col items-center justify-center gap-6 sm:gap-8 lg:flex-row lg:items-center lg:gap-14 xl:gap-20 [@media(max-height:580px)_and_(orientation:landscape)]:flex-row [@media(max-height:580px)_and_(orientation:landscape)]:gap-10">
            <div className="stopwatch-dial-stage relative aspect-square shrink-0">
              <svg
                viewBox="0 0 360 360"
                role="img"
                aria-label={`Countdown timer showing ${formattedRemaining} remaining`}
                className="h-full w-full select-none drop-shadow-[0_14px_34px_rgba(17,19,24,0.07)] dark:drop-shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
              >
                <circle
                  cx={DIAL_CENTER}
                  cy={DIAL_CENTER}
                  r="174"
                  className="fill-white stroke-[#E0E3E9] transition-colors duration-200 dark:fill-[#14161B] dark:stroke-[#262B35]"
                  strokeWidth="1.5"
                />
                <circle
                  cx={DIAL_CENTER}
                  cy={DIAL_CENTER}
                  r={ARC_RADIUS}
                  className="fill-none stroke-[#EEF0F4] transition-colors duration-200 dark:stroke-[#1E222B]"
                  strokeWidth="3.5"
                />
                {progress > 0 && (
                  <circle
                    cx={DIAL_CENTER}
                    cy={DIAL_CENTER}
                    r={ARC_RADIUS}
                    fill="none"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={ARC_CIRCUMFERENCE}
                    strokeDashoffset={dashOffset}
                    transform={`rotate(-90 ${DIAL_CENTER} ${DIAL_CENTER})`}
                    className={
                      status === 'idle'
                        ? 'stroke-[#C3C8D1] dark:stroke-[#3A4150]'
                        : 'stroke-[#D93829] dark:stroke-[#F05242]'
                    }
                  />
                )}
                <circle
                  cx={DIAL_CENTER}
                  cy={DIAL_CENTER}
                  r="116"
                  className="fill-none stroke-[#F1F3F6] transition-colors duration-200 dark:stroke-[#1B1F27]"
                  strokeWidth="1"
                />
                <g>
                  {TICK_INDICES.map((index) => {
                    const isMajor = index % 5 === 0;
                    const isQuarter = index % 15 === 0;
                    const angle = index * 6;
                    return (
                      <line
                        key={index}
                        x1={DIAL_CENTER}
                        y1={24}
                        x2={DIAL_CENTER}
                        y2={isQuarter ? 38 : isMajor ? 34 : 29}
                        transform={`rotate(${angle} ${DIAL_CENTER} ${DIAL_CENTER})`}
                        strokeLinecap="round"
                        strokeWidth={isQuarter ? 2.6 : isMajor ? 1.9 : 1}
                        className={
                          isMajor
                            ? 'stroke-[#8F96A3] transition-colors duration-200 dark:stroke-[#4F5666]'
                            : 'stroke-[#D2D6DE] transition-colors duration-200 dark:stroke-[#2A303C]'
                        }
                      />
                    );
                  })}
                </g>
                {status !== 'idle' && progress > 0 && progress < 1 && (
                  <circle
                    cx={markerX}
                    cy={markerY}
                    r="5.5"
                    className="fill-[#D93829] stroke-white dark:fill-[#F05242] dark:stroke-[#14161B]"
                    strokeWidth="2"
                  />
                )}
              </svg>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
                {status === 'completed' ? (
                  <div className="flex flex-col items-center gap-2">
                    <Bell className="h-8 w-8 text-[#D93829] dark:text-[#F05242]" strokeWidth={1.75} aria-hidden="true" />
                    <span className="text-[clamp(1.25rem,3vw,1.85rem)] font-semibold tracking-[-0.015em] text-[#111318] dark:text-[#F2F4F7]">
                      Time is up
                    </span>
                    <span className="text-[14px] text-[#5B616E] dark:text-[#959CA8]">
                      {formatCountdown(totalDurationMs)} complete
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <span className="tabular-time text-[clamp(2.25rem,min(6vw,7dvh),4.2rem)] font-medium tracking-[-0.03em] text-[#111318] dark:text-[#F2F4F7]">
                      {Math.round(progress * 100)}%
                    </span>
                    <span className="mt-1.5 text-[clamp(0.8rem,1.4vw,0.95rem)] text-[#5B616E] dark:text-[#959CA8]">
                      {status === 'running'
                        ? `Ends at ${getEndTimeLabel(remainingMs)}`
                        : status === 'paused'
                          ? 'Paused'
                          : configuredTotalSeconds > 0
                            ? 'Ready to start'
                            : 'Set a duration'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex w-full max-w-lg flex-col items-center lg:w-auto lg:min-w-[400px] lg:items-start">
              {controlsPanel(true)}
            </div>
          </div>
        )}

        {/* ACRYLIC 3D LED TIMER */}
        {clockStyle === 'acrylic' && (
          <div className="flex w-full flex-col items-center">
            <div className="stopwatch-wide-stage relative flex flex-col items-center px-1">
              <div
                className="relative w-full overflow-hidden rounded-[28px] p-[10px] sm:rounded-[38px] sm:p-[14px] lg:rounded-[46px] lg:p-[18px]"
                style={{
                  background:
                    'linear-gradient(145deg, rgba(255,255,255,0.62) 0%, rgba(215,222,232,0.28) 38%, rgba(255,255,255,0.42) 72%, rgba(165,176,192,0.34) 100%)',
                  boxShadow:
                    '0 28px 54px -12px rgba(15, 18, 26, 0.34), 0 8px 20px rgba(15, 18, 26, 0.14), inset 0 1.5px 1px rgba(255,255,255,0.9), inset 0 -2px 3px rgba(100,112,130,0.35)',
                  backdropFilter: 'blur(18px)',
                }}
              >
                <div
                  className="relative flex flex-col items-center justify-center overflow-hidden rounded-[20px] px-5 pt-10 pb-8 sm:rounded-[26px] sm:px-10 sm:pt-14 sm:pb-12 lg:rounded-[32px] lg:px-14 lg:pt-20 lg:pb-16"
                  style={{
                    background:
                      'radial-gradient(circle at 46% 18%, rgba(56, 62, 74, 0.94) 0%, rgba(20, 23, 29, 0.97) 58%, rgba(9, 11, 15, 0.99) 100%)',
                    boxShadow:
                      'inset 0 2px 14px rgba(0, 0, 0, 0.72), inset 0 0 0 1px rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-16 h-64 w-[130%] -rotate-12 bg-gradient-to-b from-white/[0.14] via-white/[0.04] to-transparent" />
                  <div
                    className="relative z-10 flex items-baseline justify-center font-mono font-medium tracking-[-0.04em]"
                    style={{
                      color: status === 'completed' ? '#FF7B6B' : '#FFFFFF',
                      opacity: ledOpacity,
                      textShadow:
                        status === 'completed'
                          ? '0 0 20px rgba(255, 123, 107, 0.65)'
                          : `0 0 ${14 * glowIntensity}px rgba(255,255,255,${0.48 * glowIntensity}), 0 0 ${32 * glowIntensity}px rgba(210,228,255,${0.26 * glowIntensity})`,
                    }}
                  >
                    <span className="tabular-time text-[clamp(2.8rem,min(12vw,17dvh),9rem)] leading-none">
                      {formattedRemaining}
                    </span>
                  </div>
                  <div className="relative z-10 mt-8 h-[4px] w-full overflow-hidden rounded-full bg-white/10 lg:mt-10">
                    <div
                      className={`h-full rounded-full transition-all duration-150 ${status === 'completed' ? 'bg-[#FF7B6B]' : 'bg-white/85'}`}
                      style={{ width: `${progress * 100}%` }}
                    />
                  </div>
                </div>
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 bottom-0 h-[3px] rounded-b-full bg-gradient-to-r from-transparent via-white/75 to-transparent" />
              </div>
              <div
                aria-hidden="true"
                className="relative -mt-0.5 h-3.5 w-[68%] rounded-b-[10px] sm:h-4 lg:h-5"
                style={{
                  background: 'linear-gradient(180deg, #8F96A2 0%, #E7EBF0 26%, #B4BBC6 62%, #6E7480 100%)',
                  boxShadow: '0 10px 18px -4px rgba(15, 18, 26, 0.35), inset 0 1px 0 rgba(255,255,255,0.75)',
                }}
              />
            </div>

            <div className="mt-7 w-full">{controlsPanel(false)}</div>
          </div>
        )}

        {/* RETRO MECHANICAL FLIP TIMER */}
        {clockStyle === 'flip' && (
          <div className="flex w-full flex-col items-center">
            <div className="flip-six-row flex flex-col items-center px-1">
              <div className="flex items-center gap-2 sm:gap-4 lg:gap-6" role="img" aria-label={`Timer showing ${formattedRemaining}`}>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <FlipDigitCard digit={hh[0]} size="lg" animate />
                  <FlipDigitCard digit={hh[1]} size="lg" animate />
                </div>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <FlipDigitCard digit={mm[0]} size="lg" animate />
                  <FlipDigitCard digit={mm[1]} size="lg" animate />
                </div>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <FlipDigitCard digit={ss[0]} size="lg" animate />
                  <FlipDigitCard digit={ss[1]} size="lg" animate />
                </div>
              </div>
              <div className="mt-6 h-[4px] w-full max-w-2xl overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-[#D93829] transition-all duration-150 dark:bg-[#F05242]"
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
              <div
                aria-hidden="true"
                className="mt-4 h-3 w-[82%] rounded-full sm:h-4"
                style={{
                  background: 'linear-gradient(180deg, #52565E 0%, #2B2E35 45%, #16181C 100%)',
                  boxShadow: '0 12px 22px -6px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
                }}
              />
            </div>

            <div className="mt-7 w-full">{controlsPanel(false)}</div>
          </div>
        )}

        {/* NEON DIGITAL TIMER */}
        {clockStyle === 'neon' && (
          <div className="flex w-full flex-col items-center">
            <div className="stopwatch-wide-stage relative flex flex-col items-center px-1">
              <div
                aria-hidden="true"
                className="neon-pulse pointer-events-none absolute -inset-4 rounded-[34px] opacity-50 blur-2xl"
                style={{ background: `radial-gradient(circle at 50% 50%, ${p.glowSoft}, transparent 65%)` }}
              />
              <div
                className="neon-border-flow relative w-full rounded-[24px] p-[2px] sm:rounded-[34px] sm:p-[3px]"
                style={{ backgroundImage: p.borderGradient, boxShadow: `0 0 28px ${p.glowSoft}, 0 24px 52px rgba(0,0,0,0.45)` }}
              >
                <div
                  className="relative flex flex-col items-center overflow-hidden rounded-[22px] px-5 pt-10 pb-8 sm:rounded-[31px] sm:px-10 sm:pt-14 sm:pb-12 lg:px-14 lg:pt-20 lg:pb-16"
                  style={{
                    background: 'radial-gradient(circle at 50% 0%, #101626 0%, #070A12 62%, #04060B 100%)',
                    boxShadow: `inset 0 0 38px rgba(0,0,0,0.85), inset 0 0 18px ${p.glowSoft}`,
                  }}
                >
                  <div
                    className="neon-pulse flex items-baseline justify-center font-mono font-medium tracking-[-0.03em]"
                    style={{
                      color: status === 'completed' ? '#FF5E7E' : p.primary,
                      textShadow:
                        status === 'completed'
                          ? '0 0 14px rgba(255,94,126,0.7)'
                          : `0 0 10px ${p.glowStrong}, 0 0 26px ${p.glowSoft}`,
                    }}
                  >
                    <span className="tabular-time text-[clamp(2.8rem,min(12vw,17dvh),9rem)] leading-none">
                      {formattedRemaining}
                    </span>
                  </div>
                  <div className="mt-8 h-[4px] w-full overflow-hidden rounded-full bg-white/10 lg:mt-10">
                    <div
                      className="h-full rounded-full transition-all duration-150"
                      style={{ width: `${progress * 100}%`, backgroundImage: p.borderGradient, boxShadow: `0 0 10px ${p.glowStrong}` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-7 w-full">{controlsPanel(false)}</div>
          </div>
        )}
      </div>
    </section>
  );
}
