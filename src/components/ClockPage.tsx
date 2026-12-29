import { useEffect, useRef, useState } from 'react';
import type { ClockCustomization, ClockStyle, TimeFormat } from '../types';
import { formatClockParts, formatDateLine } from '../utils/time';
import { ClockRenderer, isAnalogClockStyle } from './clocks/ClockRenderer';

interface ClockPageProps {
  clockStyle: ClockStyle;
  timeFormat: TimeFormat;
  onChangeTimeFormat: (format: TimeFormat) => void;
  showSeconds: boolean;
  customization: ClockCustomization;
  timerActive: boolean;
}

function getTimezoneLabel(date: Date): string {
  try {
    const parts = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' }).formatToParts(date);
    return parts.find((p) => p.type === 'timeZoneName')?.value ?? '';
  } catch {
    return '';
  }
}

export function ClockPage({
  clockStyle,
  timeFormat,
  onChangeTimeFormat,
  showSeconds,
  customization,
  timerActive,
}: ClockPageProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const lastSecRef = useRef<number>(-1);

  const analog = isAnalogClockStyle(clockStyle);
  const needsSmoothFrame = analog || clockStyle === 'hud' || clockStyle === 'progress';

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (needsSmoothFrame && !prefersReducedMotion) {
      let frameId = 0;
      const tick = () => {
        setNow(new Date());
        frameId = window.requestAnimationFrame(tick);
      };
      frameId = window.requestAnimationFrame(tick);
      return () => window.cancelAnimationFrame(frameId);
    }

    let timerId = 0;
    const schedule = () => {
      const current = new Date();
      if (current.getSeconds() !== lastSecRef.current) {
        lastSecRef.current = current.getSeconds();
        setNow(current);
      }
      const delay = 1000 - current.getMilliseconds() + 5;
      timerId = window.setTimeout(schedule, delay);
    };
    schedule();
    return () => window.clearTimeout(timerId);
  }, [needsSmoothFrame]);

  const { time, period } = formatClockParts(now, timeFormat);
  const { weekday, fullDate } = formatDateLine(now);
  const tzLabel = getTimezoneLabel(now);
  const displayTime = showSeconds ? time : time.slice(0, 5);

  const formatAndGalleryControls = (
    <div
      role="group"
      aria-label="Time format"
      className="inline-flex items-center rounded-lg border border-[#E2E5EA] bg-[#ECEEF2] p-1 transition-colors duration-200 dark:border-[#242933] dark:bg-[#14161B]"
    >
      <button
        type="button"
        aria-pressed={timeFormat === '12h'}
        onClick={() => onChangeTimeFormat('12h')}
        className={`min-h-[34px] rounded-md px-3.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] dark:focus-visible:outline-[#F05242] ${
          timeFormat === '12h'
            ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.08)] dark:bg-[#232732] dark:text-[#F2F4F7] dark:shadow-none'
            : 'text-[#5B616E] hover:text-[#111318] dark:text-[#959CA8] dark:hover:text-[#F2F4F7]'
        }`}
      >
        12-hour
      </button>
      <button
        type="button"
        aria-pressed={timeFormat === '24h'}
        onClick={() => onChangeTimeFormat('24h')}
        className={`min-h-[34px] rounded-md px-3.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] dark:focus-visible:outline-[#F05242] ${
          timeFormat === '24h'
            ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.08)] dark:bg-[#232732] dark:text-[#F2F4F7] dark:shadow-none'
            : 'text-[#5B616E] hover:text-[#111318] dark:text-[#959CA8] dark:hover:text-[#F2F4F7]'
        }`}
      >
        24-hour
      </button>
    </div>
  );

  return (
    <section
      aria-label="Clock"
      className="flex min-h-[calc(100dvh-2.5rem)] w-full flex-col items-center justify-center sm:min-h-[calc(100dvh-3rem)]"
    >
      {analog ? (
        <div
          key={clockStyle}
          className="digit-enter flex w-full flex-col items-center justify-center gap-6 sm:gap-8 lg:flex-row lg:gap-14 xl:gap-20 [@media(max-height:580px)_and_(orientation:landscape)]:flex-row [@media(max-height:580px)_and_(orientation:landscape)]:gap-10"
        >
          <ClockRenderer
            style={clockStyle}
            now={now}
            timeFormat={timeFormat}
            showSeconds={showSeconds}
            customization={customization}
            timerActive={timerActive}
            tzLabel={tzLabel}
          />

          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <div aria-live="off" className="flex items-baseline justify-center gap-2.5 lg:justify-start">
              <span className="tabular-time text-[clamp(2.5rem,min(8vw,9dvh),5.75rem)] leading-none font-medium tracking-[-0.035em] text-[#111318] dark:text-[#F2F4F7]">
                {displayTime}
              </span>
              {period && (
                <span className="font-mono text-[clamp(1rem,2.4vw,1.5rem)] font-medium tracking-[0.06em] text-[#5B616E] dark:text-[#959CA8]">
                  {period}
                </span>
              )}
            </div>

            <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[clamp(0.85rem,2vw,1.08rem)] text-[#5B616E] lg:justify-start dark:text-[#959CA8]">
              <span className="font-medium text-[#2A2F3A] dark:text-[#D1D6DF]">{weekday}</span>
              <span aria-hidden="true" className="opacity-50">·</span>
              <span>{fullDate}</span>
              {tzLabel && (
                <>
                  <span aria-hidden="true" className="opacity-50">·</span>
                  <span className="font-mono text-[12px] sm:text-[13.5px]">{tzLabel}</span>
                </>
              )}
            </p>

            <div className="mt-6 sm:mt-7">{formatAndGalleryControls}</div>
          </div>
        </div>
      ) : (
        <div
          key={clockStyle}
          className="digit-enter flex w-full flex-col items-center justify-center gap-6 sm:gap-8 [@media(max-height:580px)_and_(orientation:landscape)]:gap-4"
        >
          <ClockRenderer
            style={clockStyle}
            now={now}
            timeFormat={timeFormat}
            showSeconds={showSeconds}
            customization={customization}
            timerActive={timerActive}
            tzLabel={tzLabel}
          />
          {formatAndGalleryControls}
        </div>
      )}
    </section>
  );
}
