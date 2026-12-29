import { Bell } from 'lucide-react';
import type { TimeFormat } from '../../types';
import { formatClockParts, formatDateLine } from '../../utils/time';

interface AcrylicClockProps {
  now: Date;
  timeFormat: TimeFormat;
  showSeconds: boolean;
  brightness: number;
  timerActive: boolean;
  tzLabel: string;
}

export function AcrylicClock({
  now,
  timeFormat,
  showSeconds,
  brightness,
  timerActive,
  tzLabel,
}: AcrylicClockProps) {
  const { time, period } = formatClockParts(now, timeFormat);
  const { weekday, fullDate } = formatDateLine(now);
  const [hours, minutes, seconds] = time.split(':');

  const ledOpacity = Math.min(1, Math.max(0.45, brightness / 100));
  const glowIntensity = Math.max(0.15, (brightness - 35) / 85);

  return (
    <div className="flex w-full flex-col items-center px-2">
      {/* Grounded desk assembly */}
      <div className="clock-wide-stage relative flex flex-col items-center">
        {/* Thick Transparent 3D Acrylic Enclosure */}
        <div
          className="relative w-full overflow-hidden rounded-[28px] p-[10px] sm:rounded-[34px] sm:p-[14px]"
          style={{
            background:
              'linear-gradient(145deg, rgba(255,255,255,0.62) 0%, rgba(215,222,232,0.28) 38%, rgba(255,255,255,0.42) 72%, rgba(165,176,192,0.34) 100%)',
            boxShadow:
              '0 28px 54px -12px rgba(15, 18, 26, 0.34), 0 8px 20px rgba(15, 18, 26, 0.14), inset 0 1.5px 1px rgba(255,255,255,0.9), inset 0 -2px 3px rgba(100,112,130,0.35), inset 1.5px 0 2px rgba(255,255,255,0.6), inset -1.5px 0 2px rgba(120,132,150,0.3)',
            backdropFilter: 'blur(18px)',
          }}
        >
          {/* Smoked Inner Acrylic Display Core */}
          <div
            className="relative flex flex-col items-center justify-center overflow-hidden rounded-[20px] px-5 pt-10 pb-7 sm:rounded-[24px] sm:px-12 sm:pt-16 sm:pb-10"
            style={{
              background:
                'radial-gradient(circle at 46% 18%, rgba(56, 62, 74, 0.94) 0%, rgba(20, 23, 29, 0.97) 58%, rgba(9, 11, 15, 0.99) 100%)',
              boxShadow:
                'inset 0 2px 14px rgba(0, 0, 0, 0.72), inset 0 0 0 1px rgba(255, 255, 255, 0.08)',
            }}
          >
            {/* Top-left subtle glass refraction sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-16 h-64 w-[130%] -rotate-12 bg-gradient-to-b from-white/[0.14] via-white/[0.04] to-transparent"
            />
            {/* Secondary vertical acrylic edge glint */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-5 w-10 bg-gradient-to-r from-transparent via-white/[0.035] to-transparent"
            />

            {/* Main LED Time Display */}
            <div
              className="relative z-10 flex items-baseline justify-center font-mono font-medium tracking-[-0.04em] text-white"
              style={{
                opacity: ledOpacity,
                textShadow: `0 0 ${14 * glowIntensity}px rgba(255,255,255,${0.48 * glowIntensity}), 0 0 ${32 * glowIntensity}px rgba(210,228,255,${0.26 * glowIntensity})`,
              }}
              aria-label={`Digital acrylic clock showing ${time}${period ? ` ${period}` : ''}`}
            >
              <span
                key={`h-${hours}`}
                className="digit-enter tabular-time text-[clamp(3.2rem,min(13vw,20dvh),8.6rem)] leading-none"
              >
                {hours}
              </span>
              <span className="neon-colon mx-1 text-[clamp(2.8rem,min(10.5vw,17dvh),7.2rem)] leading-none text-white/75 sm:mx-2.5">
                :
              </span>
              <span
                key={`m-${minutes}`}
                className="digit-enter tabular-time text-[clamp(3.2rem,min(13vw,20dvh),8.6rem)] leading-none"
              >
                {minutes}
              </span>

              {showSeconds && (
                <div className="ml-2 flex flex-col items-start self-end pb-1.5 sm:ml-4 sm:pb-3">
                  <span
                    key={`s-${seconds}`}
                    className="digit-enter tabular-time text-[clamp(1.35rem,min(4.8vw,7.5dvh),3.1rem)] leading-none text-white/85"
                  >
                    {seconds}
                  </span>
                  {period && (
                    <span className="mt-1 font-mono text-[10px] font-medium tracking-[0.14em] text-white/55 sm:text-[13px]">
                      {period}
                    </span>
                  )}
                </div>
              )}

              {!showSeconds && period && (
                <span className="ml-2.5 self-end pb-1.5 font-mono text-[13px] font-medium tracking-[0.12em] text-white/60 sm:ml-4 sm:pb-3.5 sm:text-[18px]">
                  {period}
                </span>
              )}
            </div>

            {/* Secondary Info Row inside acrylic display */}
            <div className="relative z-10 mt-6 flex w-full items-center justify-between border-t border-white/[0.08] pt-3.5 text-[11px] text-white/60 sm:mt-8 sm:pt-4 sm:text-[12px]">
              <div className="flex items-center gap-2">
                <span className="font-medium text-white/80">{weekday}</span>
                <span aria-hidden="true" className="opacity-40">·</span>
                <span>{fullDate}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {tzLabel && <span className="font-mono text-white/45">{tzLabel}</span>}
                {timerActive && (
                  <Bell
                    className="h-3.5 w-3.5 text-[#FF8A7A]"
                    strokeWidth={2}
                    aria-label="Timer running"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Polished Bottom Edge Thickness Highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 bottom-0 h-[3px] rounded-b-full bg-gradient-to-r from-transparent via-white/75 to-transparent"
          />
        </div>

        {/* Brushed-Aluminium Desk Stand */}
        <div
          aria-hidden="true"
          className="relative -mt-0.5 h-3.5 w-[68%] rounded-b-[10px] sm:h-4"
          style={{
            background:
              'linear-gradient(180deg, #8F96A2 0%, #E7EBF0 26%, #B4BBC6 62%, #6E7480 100%)',
            boxShadow:
              '0 10px 18px -4px rgba(15, 18, 26, 0.35), inset 0 1px 0 rgba(255,255,255,0.75)',
          }}
        />
        {/* Soft Desk Contact Shadow */}
        <div
          aria-hidden="true"
          className="mt-1 h-2.5 w-[76%] rounded-full bg-black/15 blur-md dark:bg-black/55"
        />
      </div>
    </div>
  );
}
