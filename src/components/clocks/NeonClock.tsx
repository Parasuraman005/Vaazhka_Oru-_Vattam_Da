import type { NeonPalette, TimeFormat } from '../../types';
import { formatClockParts, formatDateLine } from '../../utils/time';
import { NEON_PALETTES } from './neonPalettes';

interface NeonClockProps {
  now: Date;
  timeFormat: TimeFormat;
  showSeconds: boolean;
  palette: NeonPalette;
  brightness?: number;
  tzLabel: string;
}

export function NeonClock({
  now,
  timeFormat,
  showSeconds,
  palette,
  brightness = 100,
  tzLabel,
}: NeonClockProps) {
  const { time, period } = formatClockParts(now, timeFormat);
  const { weekday, fullDate } = formatDateLine(now);
  const [hours, minutes, seconds] = time.split(':');
  const p = NEON_PALETTES[palette];
  const factor = Math.max(0.45, Math.min(1.25, brightness / 100));

  return (
    <div className="flex w-full flex-col items-center px-2">
      <div className="clock-wide-stage relative flex flex-col items-center">
        <div
          aria-hidden="true"
          className="neon-pulse pointer-events-none absolute -inset-4 rounded-[34px] blur-2xl"
          style={{
            opacity: 0.5 * factor,
            background: `radial-gradient(circle at 30% 40%, ${p.glowSoft}, transparent 60%), radial-gradient(circle at 75% 60%, ${p.glowSoft}, transparent 60%)`,
          }}
        />

        <div
          className="neon-border-flow relative w-full rounded-[24px] p-[2px] sm:rounded-[30px]"
          style={{
            backgroundImage: p.borderGradient,
            boxShadow: `0 0 ${28 * factor}px ${p.glowSoft}, 0 24px 52px rgba(0,0,0,0.45)`,
          }}
        >
          <div
            className="relative flex flex-col items-center overflow-hidden rounded-[22px] px-5 pt-10 pb-8 sm:rounded-[28px] sm:px-12 sm:pt-16 sm:pb-10"
            style={{
              background:
                'radial-gradient(circle at 50% 0%, #101626 0%, #070A12 62%, #04060B 100%)',
              boxShadow: `inset 0 0 38px rgba(0,0,0,0.85), inset 0 0 18px ${p.glowSoft}`,
            }}
          >
            <span aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 border-t border-l opacity-55" style={{ borderColor: p.primary }} />
            <span aria-hidden="true" className="pointer-events-none absolute top-3.5 right-3.5 h-3 w-3 border-t border-r opacity-55" style={{ borderColor: p.secondary }} />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3.5 left-3.5 h-3 w-3 border-b border-l opacity-55" style={{ borderColor: p.accent }} />
            <span aria-hidden="true" className="pointer-events-none absolute right-3.5 bottom-3.5 h-3 w-3 border-r border-b opacity-55" style={{ borderColor: p.primary }} />

            <div
              className="neon-pulse flex items-baseline justify-center font-mono font-medium tracking-[-0.03em]"
              style={{
                color: p.primary,
                opacity: Math.min(1, 0.55 + factor * 0.45),
                textShadow: `0 0 ${10 * factor}px ${p.glowStrong}, 0 0 ${26 * factor}px ${p.glowSoft}`,
              }}
              aria-label={`Neon digital clock showing ${time}${period ? ` ${period}` : ''}`}
            >
              <span key={`nh-${hours}`} className="digit-enter tabular-time text-[clamp(3.1rem,min(12vw,19dvh),8rem)] leading-none">
                {hours}
              </span>
              <span className="neon-colon mx-1 text-[clamp(2.6rem,min(10vw,16dvh),6.8rem)] leading-none sm:mx-2.5" style={{ color: p.secondary }}>
                :
              </span>
              <span key={`nm-${minutes}`} className="digit-enter tabular-time text-[clamp(3.1rem,min(12vw,19dvh),8rem)] leading-none">
                {minutes}
              </span>

              {showSeconds && (
                <>
                  <span className="neon-colon mx-1 text-[clamp(2rem,min(7.5vw,12dvh),5rem)] leading-none sm:mx-2" style={{ color: p.accent }}>
                    :
                  </span>
                  <span key={`ns-${seconds}`} className="digit-enter tabular-time text-[clamp(1.9rem,min(6.8vw,11dvh),4.4rem)] leading-none" style={{ color: p.primary }}>
                    {seconds}
                  </span>
                </>
              )}
            </div>

            <div className="mt-6 flex w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 border-t border-white/[0.08] pt-4 text-[12px] text-[#9AA6BD] sm:mt-8 sm:text-[13px]">
              {period && (
                <>
                  <span className="font-mono font-semibold tracking-[0.12em]" style={{ color: p.primary }}>
                    {period}
                  </span>
                  <span aria-hidden="true" className="opacity-40">·</span>
                </>
              )}
              <span className="font-medium text-[#E2E8F5]">{weekday}</span>
              <span aria-hidden="true" className="opacity-40">·</span>
              <span>{fullDate}</span>
              {tzLabel && (
                <>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span className="font-mono text-[#7C88A0]">{tzLabel}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="mt-2 h-2.5 w-[72%] rounded-full opacity-45 blur-lg"
          style={{ background: p.borderGradient }}
        />
      </div>
    </div>
  );
}
