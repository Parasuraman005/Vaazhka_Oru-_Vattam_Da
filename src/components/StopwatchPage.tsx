import { useEffect } from 'react';
import { Flag, Pause, Play, RotateCcw } from 'lucide-react';
import type { LapEntry } from '../types';
import { formatStopwatchCompact, formatStopwatchParts } from '../utils/time';

interface StopwatchPageProps {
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
  const secondsProgress = (elapsedMs % 60000) / 60000;
  const handAngle = secondsProgress * 360;
  const dashOffset = ARC_CIRCUMFERENCE * (1 - secondsProgress);

  const lastLapTotal = laps.length > 0 ? laps[0].totalMs : 0;
  const currentLapSplit = Math.max(0, elapsedMs - lastLapTotal);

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

  return (
    <section
      aria-label="Stopwatch"
      className="flex w-full flex-col items-center"
    >
      {/* Matching Chronograph Dial */}
      <div className="relative aspect-square w-full max-w-[300px] sm:max-w-[356px]">
        <svg
          viewBox="0 0 360 360"
          role="img"
          aria-label={`Stopwatch chronograph dial showing ${main}.${centiseconds}`}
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

          {/* Base inner track */}
          <circle
            cx={DIAL_CENTER}
            cy={DIAL_CENTER}
            r={ARC_RADIUS}
            className="fill-none stroke-[#EEF0F4] transition-colors duration-200 dark:stroke-[#1E222B]"
            strokeWidth="2.5"
          />

          {/* Elapsed second-sweep progress arc */}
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

          {/* Subtle chapter ring */}
          <circle
            cx={DIAL_CENTER}
            cy={DIAL_CENTER}
            r="108"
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

          {/* Chronograph numerals */}
          <g className="fill-[#5B616E] font-mono text-[14px] font-medium transition-colors duration-200 dark:fill-[#959CA8]">
            {CARDINAL_SECONDS.map(({ label, x, y }) => (
              <text
                key={label}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {label}
              </text>
            ))}
          </g>

          {/* Subtle active lap readout inside lower dial half */}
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

          {/* Chronograph sweep hand */}
          <g transform={`rotate(${handAngle} ${DIAL_CENTER} ${DIAL_CENTER})`}>
            <line
              x1={DIAL_CENTER}
              y1={DIAL_CENTER + 34}
              x2={DIAL_CENTER}
              y2={36}
              strokeWidth="2.1"
              strokeLinecap="round"
              className="stroke-[#D93829] dark:stroke-[#F05242]"
            />
            <circle
              cx={DIAL_CENTER}
              cy={DIAL_CENTER + 26}
              r="3.2"
              className="fill-[#D93829] dark:fill-[#F05242]"
            />
          </g>

          {/* Center arbor pin */}
          <circle
            cx={DIAL_CENTER}
            cy={DIAL_CENTER}
            r="6"
            className="fill-[#111318] transition-colors duration-200 dark:fill-[#F2F4F7]"
          />
          <circle
            cx={DIAL_CENTER}
            cy={DIAL_CENTER}
            r="2.4"
            className="fill-[#D93829] dark:fill-[#F05242]"
          />
        </svg>
      </div>

      {/* Digital Stopwatch Readout */}
      <div className="mt-8 flex flex-col items-center text-center sm:mt-10">
        <div
          aria-live="off"
          className="flex items-baseline justify-center"
        >
          <span className="tabular-time text-[clamp(2.5rem,7vw,3.85rem)] leading-none font-medium tracking-[-0.03em] text-[#111318] dark:text-[#F2F4F7]">
            {main}
          </span>
          <span className="tabular-time ml-1 text-[clamp(1.25rem,3vw,1.85rem)] leading-none font-medium text-[#5B616E] dark:text-[#959CA8]">
            .{centiseconds}
          </span>
        </div>

        {/* Status / hint line */}
        <p className="mt-3 text-[13px] text-[#5B616E] sm:text-[14px] dark:text-[#959CA8]">
          {running
            ? 'Stopwatch running'
            : elapsedMs > 0
              ? 'Paused'
              : 'Ready to time'}
        </p>

        {/* Action controls */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onStartPause}
            className={`inline-flex h-11 min-w-[126px] items-center justify-center gap-2 rounded-lg px-6 text-[14px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] dark:focus-visible:outline-[#F05242] ${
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
            className="inline-flex h-11 min-w-[104px] items-center justify-center gap-2 rounded-lg border border-[#E2E5EA] bg-white px-5 text-[14px] font-medium whitespace-nowrap shrink-0 text-[#111318] transition-colors duration-150 hover:bg-[#EEF0F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white dark:border-[#262B35] dark:bg-[#14161B] dark:text-[#F2F4F7] dark:hover:bg-[#1D2129] dark:focus-visible:outline-[#F05242] dark:disabled:hover:bg-[#14161B]"
          >
            <Flag className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Lap</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={elapsedMs === 0}
            className="inline-flex h-11 min-w-[104px] items-center justify-center gap-2 rounded-lg border border-[#E2E5EA] bg-white px-5 text-[14px] font-medium whitespace-nowrap shrink-0 text-[#111318] transition-colors duration-150 hover:bg-[#EEF0F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white dark:border-[#262B35] dark:bg-[#14161B] dark:text-[#F2F4F7] dark:hover:bg-[#1D2129] dark:focus-visible:outline-[#F05242] dark:disabled:hover:bg-[#14161B]"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {/* Quiet keyboard hint on desktop */}
        <p className="mt-5 hidden text-[12px] text-[#7A818F] sm:block dark:text-[#6F7685]">
          Space to start or pause · L for lap · R to reset
        </p>
      </div>

      {/* Lap Records */}
      {laps.length > 0 && (
        <div className="mt-10 w-full max-w-lg border-t border-[#E2E5EA] pt-5 dark:border-[#22262F]">
          <div className="mb-3 flex items-baseline justify-between px-1">
            <h2 className="text-[13px] font-medium text-[#111318] dark:text-[#F2F4F7]">
              Laps
            </h2>
            <span className="text-[12px] tabular-nums text-[#5B616E] dark:text-[#959CA8]">
              {laps.length} {laps.length === 1 ? 'recorded' : 'recorded'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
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
                    <tr
                      key={lap.id}
                      className="text-[14px] transition-colors hover:bg-[#ECEEF2]/60 dark:hover:bg-[#161920]"
                    >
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
      )}
    </section>
  );
}
