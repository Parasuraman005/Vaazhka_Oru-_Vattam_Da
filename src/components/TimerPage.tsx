import { Bell, ChevronDown, ChevronUp, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { formatCountdown, pad2 } from '../utils/time';

interface TimerPageProps {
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

  return (
    <section
      aria-label="Countdown timer"
      className="flex w-full flex-col items-center"
    >
      {/* Matching Countdown Dial Ring */}
      <div className="relative aspect-square w-full max-w-[300px] sm:max-w-[356px]">
        <svg
          viewBox="0 0 360 360"
          role="img"
          aria-label={`Countdown timer showing ${formatCountdown(activeRemainingMs)} remaining`}
          className="h-full w-full select-none drop-shadow-[0_14px_34px_rgba(17,19,24,0.07)] dark:drop-shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
        >
          {/* Outer bezel */}
          <circle
            cx={DIAL_CENTER}
            cy={DIAL_CENTER}
            r="174"
            className="fill-white stroke-[#E0E3E9] transition-colors duration-200 dark:fill-[#14161B] dark:stroke-[#262B35]"
            strokeWidth="1.5"
          />

          {/* Base track */}
          <circle
            cx={DIAL_CENTER}
            cy={DIAL_CENTER}
            r={ARC_RADIUS}
            className="fill-none stroke-[#EEF0F4] transition-colors duration-200 dark:stroke-[#1E222B]"
            strokeWidth="3.5"
          />

          {/* Remaining progress arc */}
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
                status === 'completed'
                  ? 'stroke-[#D93829] dark:stroke-[#F05242]'
                  : status === 'idle'
                    ? 'stroke-[#C3C8D1] dark:stroke-[#3A4150]'
                    : 'stroke-[#D93829] dark:stroke-[#F05242]'
              }
            />
          )}

          {/* Subtle chapter ring */}
          <circle
            cx={DIAL_CENTER}
            cy={DIAL_CENTER}
            r="116"
            className="fill-none stroke-[#F1F3F6] transition-colors duration-200 dark:stroke-[#1B1F27]"
            strokeWidth="1"
          />

          {/* 60 calibrated ticks */}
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

          {/* Moving index marker on the remaining arc tip */}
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

        {/* Quiet center focal indicator inside the dial */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
          {status === 'completed' ? (
            <div className="flex flex-col items-center gap-2">
              <Bell
                className="h-6 w-6 text-[#D93829] dark:text-[#F05242]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="text-[18px] font-semibold tracking-[-0.015em] text-[#111318] dark:text-[#F2F4F7]">
                Time is up
              </span>
              <span className="text-[13px] text-[#5B616E] dark:text-[#959CA8]">
                {formatCountdown(totalDurationMs)} complete
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <span className="tabular-time text-[clamp(1.75rem,4vw,2.2rem)] font-medium tracking-[-0.025em] text-[#111318] dark:text-[#F2F4F7]">
                {Math.round(progress * 100)}%
              </span>
              <span className="mt-1 text-[13px] text-[#5B616E] dark:text-[#959CA8]">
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

      {/* Digital Countdown Display / Editable Time Fields */}
      <div className="mt-8 flex w-full flex-col items-center text-center sm:mt-10">
        {status === 'idle' ? (
          <div
            role="group"
            aria-label="Set countdown duration"
            className="flex items-center justify-center gap-1 sm:gap-2"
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
                    className="tabular-time mx-1 -mt-5 text-[clamp(2rem,6vw,3.1rem)] font-normal text-[#8F96A3] sm:mx-1.5 dark:text-[#5C6373]"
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
                    className="tabular-time w-[4.4rem] rounded-lg border border-transparent bg-transparent py-1 text-center text-[clamp(2.25rem,6.5vw,3.5rem)] leading-none font-medium tracking-[-0.03em] text-[#111318] transition-colors hover:border-[#E2E5EA] hover:bg-white focus:border-[#D93829] focus:bg-white focus:outline-none sm:w-[5.75rem] dark:text-[#F2F4F7] dark:hover:border-[#262B35] dark:hover:bg-[#14161B] dark:focus:border-[#F05242] dark:focus:bg-[#14161B]"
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
          <div className="flex flex-col items-center">
            <span
              aria-live="off"
              className={`tabular-time text-[clamp(2.5rem,7vw,3.85rem)] leading-none font-medium tracking-[-0.03em] ${
                status === 'completed'
                  ? 'text-[#D93829] dark:text-[#F05242]'
                  : 'text-[#111318] dark:text-[#F2F4F7]'
              }`}
            >
              {formatCountdown(remainingMs)}
            </span>
            <p className="mt-3 text-[13px] text-[#5B616E] sm:text-[14px] dark:text-[#959CA8]">
              {status === 'completed'
                ? 'Countdown finished'
                : `${formatCountdown(totalDurationMs)} total`}
            </p>
          </div>
        )}

        {/* Controls */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {status === 'idle' && (
            <button
              type="button"
              onClick={onStart}
              disabled={configuredTotalSeconds === 0}
              className="inline-flex h-11 min-w-[126px] items-center justify-center gap-2 rounded-lg bg-[#111318] px-6 text-[14px] font-medium whitespace-nowrap shrink-0 text-white transition-all duration-150 hover:bg-[#262A34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#F2F4F7] dark:text-[#0B0D11] dark:hover:bg-[#DCE0E8] dark:focus-visible:outline-[#F05242]"
            >
              <Play className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Start</span>
            </button>
          )}

          {status === 'running' && (
            <button
              type="button"
              onClick={onPause}
              className="inline-flex h-11 min-w-[126px] items-center justify-center gap-2 rounded-lg bg-[#D93829] px-6 text-[14px] font-medium whitespace-nowrap shrink-0 text-white transition-all duration-150 hover:bg-[#C22F21] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] dark:bg-[#F05242] dark:text-[#0B0D11] dark:hover:bg-[#E04637] dark:focus-visible:outline-[#F05242]"
            >
              <Pause className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Pause</span>
            </button>
          )}

          {status === 'paused' && (
            <button
              type="button"
              onClick={onResume}
              className="inline-flex h-11 min-w-[126px] items-center justify-center gap-2 rounded-lg bg-[#111318] px-6 text-[14px] font-medium whitespace-nowrap shrink-0 text-white transition-all duration-150 hover:bg-[#262A34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] dark:bg-[#F2F4F7] dark:text-[#0B0D11] dark:hover:bg-[#DCE0E8] dark:focus-visible:outline-[#F05242]"
            >
              <Play className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Resume</span>
            </button>
          )}

          {status === 'completed' && (
            <button
              type="button"
              onClick={onStart}
              className="inline-flex h-11 min-w-[126px] items-center justify-center gap-2 rounded-lg bg-[#111318] px-6 text-[14px] font-medium whitespace-nowrap shrink-0 text-white transition-all duration-150 hover:bg-[#262A34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] dark:bg-[#F2F4F7] dark:text-[#0B0D11] dark:hover:bg-[#DCE0E8] dark:focus-visible:outline-[#F05242]"
            >
              <Play className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Restart</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            disabled={status === 'idle' && configuredTotalSeconds === 0}
            className="inline-flex h-11 min-w-[104px] items-center justify-center gap-2 rounded-lg border border-[#E2E5EA] bg-white px-5 text-[14px] font-medium whitespace-nowrap shrink-0 text-[#111318] transition-colors duration-150 hover:bg-[#EEF0F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white dark:border-[#262B35] dark:bg-[#14161B] dark:text-[#F2F4F7] dark:hover:bg-[#1D2129] dark:focus-visible:outline-[#F05242] dark:disabled:hover:bg-[#14161B]"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
            aria-pressed={soundEnabled}
            className="inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-lg border border-[#E2E5EA] bg-white px-3.5 text-[13px] font-medium whitespace-nowrap shrink-0 text-[#5B616E] transition-colors duration-150 hover:bg-[#EEF0F3] hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] dark:border-[#262B35] dark:bg-[#14161B] dark:text-[#959CA8] dark:hover:bg-[#1D2129] dark:hover:text-[#F2F4F7] dark:focus-visible:outline-[#F05242]"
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
          <div className="mt-8 w-full max-w-md border-t border-[#E2E5EA] pt-5 dark:border-[#22262F]">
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
    </section>
  );
}
