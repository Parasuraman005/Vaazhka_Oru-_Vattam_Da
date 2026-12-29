import type { GradientPreset, TimeFormat } from '../../types';
import { formatClockParts, formatDateLine } from '../../utils/time';
import { GRADIENT_PRESETS } from './registry';

// ── 18. TYPOGRAPHY CLOCK ────────────────────────────────────────────────────
export function TypographyClock({
  now,
  timeFormat,
  showSeconds,
  tzLabel,
}: {
  now: Date;
  timeFormat: TimeFormat;
  showSeconds: boolean;
  tzLabel: string;
}) {
  const { time, period } = formatClockParts(now, timeFormat);
  const { weekday, fullDate } = formatDateLine(now);
  const [hours, minutes, seconds] = time.split(':');

  return (
    <div className="flex w-full flex-col items-center px-4 text-center">
      <div
        className="flex flex-col items-center leading-[0.86] tracking-[-0.06em]"
        role="img"
        aria-label={`Typography clock showing ${showSeconds ? time : `${hours}:${minutes}`}${period ? ` ${period}` : ''}`}
      >
        <span className="font-sans text-[clamp(4.8rem,min(21vw,30dvh),15rem)] font-bold text-[#111318] dark:text-[#F2F4F7]">
          {hours}
        </span>
        <span className="font-sans text-[clamp(4.8rem,min(21vw,30dvh),15rem)] font-light text-[#5B616E] dark:text-[#9AA3B5]">
          {minutes}
        </span>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[14px] text-[#5B616E] sm:text-[15px] dark:text-[#959CA8]">
        {showSeconds && (
          <>
            <span className="tabular-time font-medium text-[#D93829] dark:text-[#F05242]">
              {seconds}s
            </span>
            <span aria-hidden="true" className="opacity-45">·</span>
          </>
        )}
        {period && (
          <>
            <span className="font-mono font-medium tracking-[0.12em]">{period}</span>
            <span aria-hidden="true" className="opacity-45">·</span>
          </>
        )}
        <span className="font-medium text-[#2A2F3A] dark:text-[#D1D6DF]">{weekday}</span>
        <span aria-hidden="true" className="opacity-45">·</span>
        <span>{fullDate}</span>
        {tzLabel && (
          <>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span className="font-mono text-[12px]">{tzLabel}</span>
          </>
        )}
      </div>
    </div>
  );
}

// ── 20. GRADIENT CLOCK ──────────────────────────────────────────────────────
export function GradientClock({
  now,
  timeFormat,
  showSeconds,
  gradientPreset,
  tzLabel,
}: {
  now: Date;
  timeFormat: TimeFormat;
  showSeconds: boolean;
  gradientPreset: GradientPreset;
  tzLabel: string;
}) {
  const { time, period } = formatClockParts(now, timeFormat);
  const { weekday, fullDate } = formatDateLine(now);
  const display = showSeconds ? time : time.slice(0, 5);
  const preset = GRADIENT_PRESETS[gradientPreset];

  return (
    <div className="flex w-full flex-col items-center px-2">
      <div className="clock-circle-solo relative aspect-square">
        {/* Ambient blurred halo */}
        <div
          aria-hidden="true"
          className="gradient-shift pointer-events-none absolute -inset-3 rounded-full opacity-35 blur-2xl"
          style={{ background: preset.background }}
        />
        {/* Luminous circular gradient dial */}
        <div
          className="gradient-shift relative flex h-full w-full flex-col items-center justify-center rounded-full border border-white/25 px-6 text-center shadow-[0_24px_54px_rgba(0,0,0,0.28)]"
          style={{ background: preset.background }}
          role="img"
          aria-label={`Gradient clock showing ${display}${period ? ` ${period}` : ''}`}
        >
          <span
            className="tabular-time text-[clamp(2.4rem,8vw,3.55rem)] leading-none font-medium tracking-[-0.03em]"
            style={{ color: preset.text }}
          >
            {display}
          </span>
          {period && (
            <span
              className="mt-2 font-mono text-[12px] font-semibold tracking-[0.18em]"
              style={{ color: preset.subtext }}
            >
              {period}
            </span>
          )}
          <span className="mt-3 text-[13px]" style={{ color: preset.subtext }}>
            {weekday} · {fullDate}
          </span>
          {tzLabel && (
            <span
              className="mt-1 font-mono text-[11px] opacity-80"
              style={{ color: preset.subtext }}
            >
              {tzLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
