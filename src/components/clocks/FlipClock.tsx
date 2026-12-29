import type { TimeFormat } from '../../types';
import { formatClockParts, formatDateLine } from '../../utils/time';
import { FlipDigitCard } from './FlipDigitCard';

interface FlipClockProps {
  now: Date;
  timeFormat: TimeFormat;
  showSeconds: boolean;
  tzLabel: string;
}

export function FlipClock({
  now,
  timeFormat,
  showSeconds,
  tzLabel,
}: FlipClockProps) {
  const { time, period } = formatClockParts(now, timeFormat);
  const { weekday, fullDate } = formatDateLine(now);
  const [hours, minutes, seconds] = time.split(':');

  const h1 = hours[0] ?? '0';
  const h2 = hours[1] ?? '0';
  const m1 = minutes[0] ?? '0';
  const m2 = minutes[1] ?? '0';
  const s1 = seconds[0] ?? '0';
  const s2 = seconds[1] ?? '0';

  return (
    <div className="flex w-full flex-col items-center px-2">
      {/* Main Split-Flap Housing Assembly */}
      <div
        className="relative flex flex-col items-center"
        role="img"
        aria-label={`Flip clock showing ${time}${period ? ` ${period}` : ''}`}
      >
        <div className="flex items-end gap-3 sm:gap-5">
          {/* Hours pair with recessed AM/PM tag */}
          <div className="relative flex items-center gap-1.5 sm:gap-2">
            <FlipDigitCard digit={h1} size="lg" />
            <FlipDigitCard digit={h2} size="lg" />
            {period && (
              <span className="pointer-events-none absolute top-2.5 left-2.5 z-30 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#EAE2D2]/70 sm:top-3 sm:left-3 sm:text-[11px]">
                {period}
              </span>
            )}
          </div>

          {/* Minutes pair */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <FlipDigitCard digit={m1} size="lg" />
            <FlipDigitCard digit={m2} size="lg" />
          </div>
        </div>

        {/* Optional Seconds as smaller split-flap cards */}
        {showSeconds && (
          <div className="mt-4 flex items-center gap-1.5 sm:mt-5 sm:gap-2">
            <FlipDigitCard digit={s1} size="sm" />
            <FlipDigitCard digit={s2} size="sm" />
          </div>
        )}

        {/* Brushed Dark Metallic / Wood Desk Stand */}
        <div
          aria-hidden="true"
          className="mt-5 h-3 w-[82%] rounded-full sm:mt-6 sm:h-3.5"
          style={{
            background:
              'linear-gradient(180deg, #52565E 0%, #2B2E35 45%, #16181C 100%)',
            boxShadow:
              '0 12px 22px -6px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
          }}
        />
      </div>

      {/* Synchronized Date & Timezone Line */}
      <p className="mt-6 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[14px] text-[#5B616E] sm:text-[15px] dark:text-[#959CA8]">
        <span className="font-medium text-[#2A2F3A] dark:text-[#D1D6DF]">{weekday}</span>
        <span aria-hidden="true" className="opacity-50">·</span>
        <span>{fullDate}</span>
        {tzLabel && (
          <>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span className="font-mono text-[12px] sm:text-[13px]">{tzLabel}</span>
          </>
        )}
      </p>
    </div>
  );
}
