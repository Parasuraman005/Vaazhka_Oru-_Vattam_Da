import { useEffect } from 'react';
import { Flag, Pause, Play, RotateCcw } from 'lucide-react';
import type { ClockStyle, LapEntry, NeonPalette } from '../types';
import { formatStopwatchCompact, formatStopwatchParts } from '../utils/time';
import { FlipDigitCard } from './clocks/FlipDigitCard';
import { NEON_PALETTES } from './clocks/neonPalettes';

interface StopwatchPageProps {
  clockStyle: ClockStyle;
  acrylicBrightness: number;
  neonPalette: NeonPalette;
  elapsedMs: number;
  running: boolean;
  laps: LapEntry[];
  onStartPause: () => void;
  onReset: () => void;
  onLap: () => void;
}

const DIAL_CENTER = 180;
const ARC_RADIUS = 166;
const ARC_CIRCUMFERENCE = 2 * Math.PI * ARC_RADIUS;
const TICK_INDICES = Array.from({ length: 60 }, (_, i) => i);
const CARDINAL_SECONDS = [
  { label: '60', x: DIAL_CENTER, y: 58 },
  { label: '15', x: 302, y: DIAL_CENTER + 1 },
  { label: '30', x: DIAL_CENTER, y: 304 },
  { label: '45', x: 58, y: DIAL_CENTER + 1 },
];

export function StopwatchPage({
  clockStyle,
  acrylicBrightness,
  neonPalette,
  elapsedMs,
  running,
  laps,
  onStartPause,
  onReset,
  onLap,
}: StopwatchPageProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'BUTTON')) {
        if (event.code === 'Space') return;
      }
      if (event.code === 'Space') {
        event.preventDefault();
        onStartPause();
      } else if (event.key.toLowerCase() === 'l' && running) {
        event.preventDefault();
        onLap();
      } else if (event.key.toLowerCase() === 'r' && elapsedMs > 0) {
        event.preventDefault();
        onReset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [elapsedMs, onLap, onReset, onStartPause, running]);

  const { main, centiseconds } = formatStopwatchParts(elapsedMs);
  const [hh, mm, ss] = main.split(':');
  const secondsProgress = (elapsedMs % 60000) / 60000;
  const handAngle = secondsProgress * 360;
  const dashOffset = ARC_CIRCUMFERENCE * (1 - secondsProgress);

  const lastLapTotal = laps.length > 0 ? laps[0].totalMs : 0;
  const currentLapSplit = Math.max(0, elapsedMs - lastLapTotal);

  const effectiveStyle =
    clockStyle === 'acrylic' || clockStyle === 'flip' || clockStyle === 'neon'
      ? clockStyle
      : 'classic';

  const p = NEON_PALETTES[neonPalette];
  const ledOpacity = Math.min(1, Math.max(0.45, acrylicBrightness / 100));
  const glowIntensity = Math.max(0.15, (acrylicBrightness - 35) / 85);

  let fastestLapId: number | null = null;
  let slowestLapId: number | null = null;
  if (laps.length >= 2) {
    let minSplit = Infinity;
    let maxSplit = -Infinity;
    for (const lap of laps) {
      if (lap.splitMs < minSplit) {
        minSplit = lap.splitMs;
        fastestLapId = lap.id;
      }
      if (lap.splitMs > maxSplit) {
        maxSplit = lap.splitMs;
        slowestLapId = lap.id;
      }
    }
    if (minSplit === maxSplit) {
      fastestLapId = null;
      slowestLapId = null;
    }
  }

  const controlsBlock = (alignStart: boolean) => (
    <div className={`flex flex-col ${alignStart ? 'items-center text-center lg:items-start lg:text-left' : 'items-center text-center'}`}>
      <p className="text-[13px] text-[#5B616E] sm:text-[14px] dark:text-[#959CA8]">
        {running
          ? 'Stopwatch running'
          : elapsedMs > 0
            ? 'Paused'
            : 'Ready to time'}
      </p>

      <div className={`mt-5 flex flex-wrap items-center gap-3 ${alignStart ? 'justify-center lg:justify-start' : 'justify-center'}`}>
        <button
          type="button"
          onClick={onStartPause}
          className={`inline-flex h-12 min-w-[136px] items-center justify-center gap-2 rounded-lg px-7 text-[15px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] dark:focus-visible:outline-[#F05242] ${
            running
              ? 'bg-[#D93829] text-white hover:bg-[#C22F21] dark:bg-[#F05242] dark:text-[#0B0D11] dark:hover:bg-[#E04637]'
              : 'bg-[#111318] text-white hover:bg-[#262A34] dark:bg-[#F2F4F7] dark:text-[#0B0D11] dark:hover:bg-[#DCE0E8]'
          }`}
        >
          {running ? (
            <>
              <Pause className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>{elapsedMs > 0 ? 'Resume' : 'Start'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onLap}
          disabled={!running}
          className="inline-flex h-12 min-w-[112px] items-center justify-center gap-2 rounded-lg border border-[#E2E5EA] bg-white px-5 text-[15px] font-medium whitespace-nowrap shrink-0 text-[#111318] transition-colors duration-150 hover:bg-[#EEF0F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white dark:border-[#262B35] dark:bg-[#14161B] dark:text-[#F2F4F7] dark:hover:bg-[#1D2129] dark:focus-visible:outline-[#F05242] dark:disabled:hover:bg-[#14161B]"
        >
          <Flag className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Lap</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={elapsedMs === 0}
          className="inline-flex h-12 min-w-[112px] items-center justify-center gap-2 rounded-lg border border-[#E2E5EA] bg-white px-5 text-[15px] font-medium whitespace-nowrap shrink-0 text-[#111318] transition-colors duration-150 hover:bg-[#EEF0F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white dark:border-[#262B35] dark:bg-[#14161B] dark:text-[#F2F4F7] dark:hover:bg-[#1D2129] dark:focus-visible:outline-[#F05242] dark:disabled:hover:bg-[#14161B]"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <p className="mt-4 hidden text-[12px] text-[#7A818F] sm:block dark:text-[#6F7685]">
        Space to start or pause · L for lap · R to reset
      </p>
    </div>
  );

  const lapsBlock = laps.length > 0 && (
    <div
      className={`w-full border-t border-[#E2E5EA] pt-5 dark:border-[#22262F] ${
        effectiveStyle === 'classic' ? 'mt-8 max-w-xl lg:mt-8 lg:max-w-lg' : 'mt-10 max-w-4xl'
      }`}
    >
      <div className="mb-3 flex items-baseline justify-between px-1">
        <h2 className="text-[13px] font-medium text-[#111318] dark:text-[#F2F4F7]">
          Laps
        </h2>
        <span className="text-[12px] tabular-nums text-[#5B616E] dark:text-[#959CA8]">
          {laps.length} recorded
        </span>
      </div>

      <div className="max-h-[34dvh] overflow-x-auto overflow-y-auto pr-1">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 bg-[#F6F7F9] dark:bg-[#0B0D11]">
            <tr className="border-b border-[#E2E5EA] text-[12px] font-medium text-[#5B616E] dark:border-[#22262F] dark:text-[#959CA8]">
              <th className="py-2.5 pl-1 pr-3 font-medium">Lap</th>
              <th className="px-3 py-2.5 font-medium">Split</th>
              <th className="py-2.5 pl-3 pr-1 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBEDF1] dark:divide-[#1C2028]">
            {laps.map((lap) => {
              const isFastest = lap.id === fastestLapId;
              const isSlowest = lap.id === slowestLapId;
              return (
                <tr key={lap.id} className="text-[14px] transition-colors hover:bg-[#ECEEF2]/60 dark:hover:bg-[#161920]">
                  <td className="py-3 pl-1 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="tabular-time font-medium text-[#111318] dark:text-[#F2F4F7]">
                        {String(lap.lapNumber).padStart(2, '0')}
                      </span>
                      {isFastest && (
                        <span className="text-[12px] font-medium text-[#15803D] dark:text-[#4ADE80]">
                          Fastest
                        </span>
                      )}
                      {isSlowest && (
                        <span className="text-[12px] font-medium text-[#B91C1C] dark:text-[#F87171]">
                          Slowest
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="tabular-time px-3 py-3 text-[#2A2F3A] dark:text-[#D1D6DF]">
                    {formatStopwatchCompact(lap.splitMs)}
                  </td>
                  <td className="tabular-time py-3 pl-3 pr-1 text-right text-[#5B616E] dark:text-[#959CA8]">
                    {formatStopwatchCompact(lap.totalMs)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <section
      aria-label="Stopwatch"
      className="flex min-h-[calc(100dvh-2.5rem)] w-full flex-col items-center justify-center sm:min-h-[calc(100dvh-3rem)]"
    >
      <div key={clockStyle} className="digit-enter flex w-full flex-col items-center justify-center">
        {/* CLASSIC DIAL STOPWATCH */}
        {effectiveStyle === 'classic' && (
          <div className="flex w-full flex-col items-center justify-center gap-6 sm:gap-8 lg:flex-row lg:items-center lg:gap-14 xl:gap-20 [@media(max-height:580px)_and_(orientation:landscape)]:flex-row [@media(max-height:580px)_and_(orientation:landscape)]:gap-10">
            <div className="stopwatch-dial-stage relative aspect-square shrink-0">
              <svg
                viewBox="0 0 360 360"
                role="img"
                aria-label={`Stopwatch chronograph dial showing ${main}.${centiseconds}`}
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
                  strokeWidth="2.5"
                />
                {elapsedMs > 0 && (
                  <circle
                    cx={DIAL_CENTER}
                    cy={DIAL_CENTER}
                    r={ARC_RADIUS}
                    fill="none"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={ARC_CIRCUMFERENCE}
                    strokeDashoffset={dashOffset}
                    transform={`rotate(-90 ${DIAL_CENTER} ${DIAL_CENTER})`}
                    className="stroke-[#D93829] dark:stroke-[#F05242]"
                  />
                )}
                <circle
                  cx={DIAL_CENTER}
                  cy={DIAL_CENTER}
                  r="108"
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
                        y1={isMajor ? 22 : 24}
                        x2={DIAL_CENTER}
                        y2={isQuarter ? 40 : isMajor ? 36 : 30}
                        transform={`rotate(${angle} ${DIAL_CENTER} ${DIAL_CENTER})`}
                        strokeLinecap="round"
                        strokeWidth={isQuarter ? 2.8 : isMajor ? 2 : 1.1}
                        className={
                          isMajor
                            ? 'stroke-[#111318] transition-colors duration-200 dark:stroke-[#EDF0F4]'
                            : 'stroke-[#C3C8D1] transition-colors duration-200 dark:stroke-[#383F4D]'
                        }
                      />
                    );
                  })}
                </g>
                <g className="fill-[#5B616E] font-mono text-[14px] font-medium transition-colors duration-200 dark:fill-[#959CA8]">
                  {CARDINAL_SECONDS.map(({ label, x, y }) => (
                    <text key={label} x={x} y={y} textAnchor="middle" dominantBaseline="central">
                      {label}
                    </text>
                  ))}
                </g>
                {elapsedMs > 0 && (
                  <text
                    x={DIAL_CENTER}
                    y={236}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="fill-[#5B616E] font-mono text-[13px] font-medium tabular-nums dark:fill-[#959CA8]"
                  >
                    {`Lap ${laps.length + 1} · ${formatStopwatchCompact(currentLapSplit)}`}
                  </text>
                )}
                <g transform={`rotate(${handAngle} ${DIAL_CENTER} ${DIAL_CENTER})`}>
                  <line x1={DIAL_CENTER} y1={DIAL_CENTER + 34} x2={DIAL_CENTER} y2={36} strokeWidth="2.1" strokeLinecap="round" className="stroke-[#D93829] dark:stroke-[#F05242]" />
                  <circle cx={DIAL_CENTER} cy={DIAL_CENTER + 26} r="3.2" className="fill-[#D93829] dark:fill-[#F05242]" />
                </g>
                <circle cx={DIAL_CENTER} cy={DIAL_CENTER} r="6" className="fill-[#111318] transition-colors duration-200 dark:fill-[#F2F4F7]" />
                <circle cx={DIAL_CENTER} cy={DIAL_CENTER} r="2.4" className="fill-[#D93829] dark:fill-[#F05242]" />
              </svg>
            </div>

            <div className="flex w-full max-w-xl flex-col items-center lg:w-auto lg:min-w-[420px] lg:items-start">
              <div className="flex items-baseline justify-center lg:justify-start" aria-live="off">
                <span className="tabular-time text-[clamp(2.8rem,min(8.5vw,9.5dvh),5.75rem)] leading-none font-medium tracking-[-0.035em] text-[#111318] dark:text-[#F2F4F7]">
                  {main}
                </span>
                <span className="tabular-time ml-1.5 text-[clamp(1.35rem,3.4vw,2.6rem)] leading-none font-medium text-[#5B616E] dark:text-[#959CA8]">
                  .{centiseconds}
                </span>
              </div>

              <div className="mt-4">{controlsBlock(true)}</div>
              {lapsBlock}
            </div>
          </div>
        )}

        {/* ACRYLIC 3D LED STOPWATCH */}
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
                    className="relative z-10 flex items-baseline justify-center font-mono font-medium tracking-[-0.04em] text-white"
                    style={{
                      opacity: ledOpacity,
                      textShadow: `0 0 ${14 * glowIntensity}px rgba(255,255,255,${0.48 * glowIntensity}), 0 0 ${32 * glowIntensity}px rgba(210,228,255,${0.26 * glowIntensity})`,
                    }}
                  >
                    <span className="tabular-time text-[clamp(2.5rem,min(11vw,16dvh),8.25rem)] leading-none">
                      {main}
                    </span>
                    <span className="tabular-time ml-1.5 text-[clamp(1.2rem,min(4.2vw,6.2dvh),3.35rem)] leading-none text-white/75">
                      .{centiseconds}
                    </span>
                  </div>
                  <div className="relative z-10 mt-8 h-[4px] w-full overflow-hidden rounded-full bg-white/10 lg:mt-10">
                    <div
                      className="h-full rounded-full bg-white/85"
                      style={{ width: `${secondsProgress * 100}%` }}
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

            <div className="mt-8">{controlsBlock(false)}</div>
            {lapsBlock}
          </div>
        )}

        {/* RETRO MECHANICAL FLIP STOPWATCH */}
        {clockStyle === 'flip' && (
          <div className="flex w-full flex-col items-center">
            <div className="flip-six-row flex flex-col items-center px-1">
              <div className="flex items-end gap-2 sm:gap-4 lg:gap-6" role="img" aria-label={`Stopwatch showing ${main}.${centiseconds}`}>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <FlipDigitCard digit={hh[0]} size="lg" animate={false} />
                  <FlipDigitCard digit={hh[1]} size="lg" animate={false} />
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
              <span className="tabular-time mt-5 font-mono text-[clamp(1.25rem,3vw,2.1rem)] font-medium text-[#5B616E] dark:text-[#959CA8]">
                .{centiseconds}
              </span>
              <div
                aria-hidden="true"
                className="mt-4 h-3 w-[82%] rounded-full sm:h-4"
                style={{
                  background: 'linear-gradient(180deg, #52565E 0%, #2B2E35 45%, #16181C 100%)',
                  boxShadow: '0 12px 22px -6px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
                }}
              />
            </div>

            <div className="mt-8">{controlsBlock(false)}</div>
            {lapsBlock}
          </div>
        )}

        {/* NEON DIGITAL STOPWATCH */}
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
                    style={{ color: p.primary, textShadow: `0 0 10px ${p.glowStrong}, 0 0 26px ${p.glowSoft}` }}
                  >
                    <span className="tabular-time text-[clamp(2.5rem,min(11vw,16dvh),8.25rem)] leading-none">{main}</span>
                    <span className="tabular-time ml-1.5 text-[clamp(1.2rem,min(4.2vw,6.2dvh),3.35rem)] leading-none" style={{ color: p.secondary }}>
                      .{centiseconds}
                    </span>
                  </div>
                  <div className="mt-8 h-[4px] w-full overflow-hidden rounded-full bg-white/10 lg:mt-10">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${secondsProgress * 100}%`, backgroundImage: p.borderGradient, boxShadow: `0 0 10px ${p.glowStrong}` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8">{controlsBlock(false)}</div>
            {lapsBlock}
          </div>
        )}
      </div>
    </section>
  );
}
