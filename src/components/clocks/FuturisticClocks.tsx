import type { DotColor, TimeFormat } from '../../types';
import { formatClockParts, formatDateLine } from '../../utils/time';
import { DOT_COLOR_MAP } from './registry';

const DOT_FONT: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ':': ['000', '000', '010', '000', '010', '000', '000'],
};

// ── 9. HOLOGRAPHIC CLOCK ────────────────────────────────────────────────────
export function HolographicClock({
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
  const display = showSeconds ? time : time.slice(0, 5);

  return (
    <div className="flex w-full flex-col items-center px-2">
      <div className="holo-float clock-wide-stage relative flex flex-col items-center">
        {/* Back translucent holographic plane */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 -top-3 bottom-3 rounded-[24px] border border-[#38BDF8]/25 bg-[#0EA5E9]/[0.07] blur-[0.4px]"
        />
        {/* Primary floating holo glass pane */}
        <div
          className="relative flex w-full flex-col items-center overflow-hidden rounded-[24px] border border-[#7DD3FC]/45 px-6 py-10 sm:px-10 sm:py-12"
          style={{
            background:
              'linear-gradient(155deg, rgba(14,165,233,0.18) 0%, rgba(12,74,110,0.34) 55%, rgba(8,47,73,0.52) 100%)',
            backdropFilter: 'blur(16px)',
            boxShadow:
              '0 0 42px rgba(56,189,248,0.28), inset 0 0 28px rgba(125,211,252,0.18), 0 24px 48px rgba(2,18,32,0.35)',
          }}
        >
          {/* Subtle scanlines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(186,230,253,0.24) 0px, rgba(186,230,253,0.24) 1px, transparent 1px, transparent 4px)',
            }}
          />
          <span
            className="tabular-time relative z-10 text-[clamp(2.8rem,10.5vw,5rem)] leading-none font-light tracking-[-0.02em] text-[#E0F2FE]"
            style={{
              textShadow:
                '0 0 12px rgba(56,189,248,0.85), 0 0 32px rgba(14,165,233,0.55), 2px 0 0 rgba(125,211,252,0.35)',
            }}
          >
            {display}
          </span>
          <div className="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-2 text-[12px] text-[#BAE6FD]/85 sm:text-[13px]">
            {period && (
              <>
                <span className="font-mono font-semibold tracking-[0.14em] text-[#7DD3FC]">
                  {period}
                </span>
                <span aria-hidden="true" className="opacity-45">·</span>
              </>
            )}
            <span>{weekday}</span>
            <span aria-hidden="true" className="opacity-45">·</span>
            <span>{fullDate}</span>
            {tzLabel && (
              <>
                <span aria-hidden="true" className="opacity-45">·</span>
                <span className="font-mono text-[#7DD3FC]/80">{tzLabel}</span>
              </>
            )}
          </div>
        </div>
        {/* Projected floor light disc */}
        <div
          aria-hidden="true"
          className="mt-5 h-3 w-[68%] rounded-full bg-[#38BDF8]/40 blur-lg"
        />
      </div>
    </div>
  );
}

// ── 10. HUD INTERFACE CLOCK ─────────────────────────────────────────────────
export function HudClock({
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
  const display = showSeconds ? time : time.slice(0, 5);
  const secProgress = (now.getSeconds() + now.getMilliseconds() / 1000) / 60;
  const r = 152;
  const circ = 2 * Math.PI * r;

  return (
    <div className="flex w-full flex-col items-center">
      <div className="clock-circle-solo relative aspect-square">
        <svg
          viewBox="0 0 380 380"
          className="h-full w-full select-none"
          role="img"
          aria-label={`HUD clock showing ${display}`}
        >
          <circle cx="190" cy="190" r="184" fill="#060B12" stroke="#1E3A5F" strokeWidth="1.5" />
          {/* Outer rotating dashed arc */}
          <g className="spin-cw-slow">
            <circle
              cx="190"
              cy="190"
              r="172"
              fill="none"
              stroke="#38BDF8"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeDasharray="18 10 4 10"
            />
          </g>
          {/* Second progress arc */}
          <circle
            cx="190"
            cy="190"
            r={r}
            fill="none"
            stroke="#0F263B"
            strokeWidth="5"
          />
          <circle
            cx="190"
            cy="190"
            r={r}
            fill="none"
            stroke="#22D3EE"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - secProgress)}
            transform="rotate(-90 190 190)"
            style={{ filter: 'drop-shadow(0 0 6px rgba(34,211,238,0.65))' }}
          />
          {/* Inner counter-rotating reticle */}
          <g className="spin-ccw-slow">
            <circle
              cx="190"
              cy="190"
              r="134"
              fill="none"
              stroke="#38BDF8"
              strokeOpacity="0.35"
              strokeWidth="1"
              strokeDasharray="40 24"
            />
            {[0, 90, 180, 270].map((a) => (
              <line
                key={a}
                x1="190"
                y1="52"
                x2="190"
                y2="64"
                transform={`rotate(${a} 190 190)`}
                stroke="#67E8F9"
                strokeWidth="2"
              />
            ))}
          </g>
          <circle cx="190" cy="190" r="118" fill="none" stroke="#1E3A5F" strokeWidth="1" />
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {period && (
            <span className="font-mono text-[11px] font-medium tracking-[0.2em] text-[#67E8F9]">
              {period}
            </span>
          )}
          <span
            className="tabular-time mt-1 font-mono text-[clamp(2rem,6vw,2.65rem)] font-medium tracking-[-0.03em] text-[#ECFEFF]"
            style={{ textShadow: '0 0 12px rgba(34,211,238,0.6)' }}
          >
            {display}
          </span>
          <span className="mt-2 font-mono text-[11px] text-[#7DD3FC]/75">
            {`${weekday.slice(0, 3).toUpperCase()} · ${fullDate}`}
          </span>
          {tzLabel && (
            <span className="mt-0.5 font-mono text-[10px] text-[#38BDF8]/65">
              {tzLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── 11. DOT MATRIX CLOCK ────────────────────────────────────────────────────
function DotMatrixGlyph({
  char,
  color,
  glow,
  opacity,
}: {
  char: string;
  color: string;
  glow: string;
  opacity: number;
}) {
  const rows = DOT_FONT[char] ?? DOT_FONT['0'];
  const cols = rows[0].length;
  return (
    <div
      className="grid gap-[3px] sm:gap-[4px]"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      aria-hidden="true"
    >
      {rows.flatMap((row, rIdx) =>
        row.split('').map((cell, cIdx) => {
          const lit = cell === '1';
          return (
            <span
              key={`${rIdx}-${cIdx}`}
              className="h-[7px] w-[7px] rounded-full transition-all duration-150 sm:h-[10px] sm:w-[10px]"
              style={{
                backgroundColor: lit ? color : 'rgba(255,255,255,0.06)',
                opacity: lit ? opacity : 1,
                boxShadow: lit ? `0 0 8px ${glow}` : 'none',
              }}
            />
          );
        })
      )}
    </div>
  );
}

export function DotMatrixClock({
  now,
  timeFormat,
  showSeconds,
  dotColor,
  brightness,
  tzLabel,
}: {
  now: Date;
  timeFormat: TimeFormat;
  showSeconds: boolean;
  dotColor: DotColor;
  brightness: number;
  tzLabel: string;
}) {
  const { time, period } = formatClockParts(now, timeFormat);
  const { weekday, fullDate } = formatDateLine(now);
  const display = showSeconds ? time : time.slice(0, 5);
  const cfg = DOT_COLOR_MAP[dotColor];
  const opacity = Math.min(1, Math.max(0.45, brightness / 100));

  return (
    <div className="flex w-full flex-col items-center px-2">
      <div
        className="clock-wide-stage relative flex flex-col items-center overflow-x-auto rounded-[22px] border border-[#22262F] bg-[#0B0C0F] px-5 py-10 sm:px-10 sm:py-14"
        style={{
          boxShadow:
            'inset 0 2px 18px rgba(0,0,0,0.85), 0 24px 48px rgba(0,0,0,0.35)',
        }}
        role="img"
        aria-label={`Dot matrix clock showing ${display}${period ? ` ${period}` : ''}`}
      >
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          {display.split('').map((ch, idx) => (
            <DotMatrixGlyph
              key={idx}
              char={ch}
              color={cfg.color}
              glow={cfg.glow}
              opacity={opacity}
            />
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-2 text-[12px] text-[#7D8596]">
          {period && (
            <>
              <span className="font-mono font-semibold" style={{ color: cfg.color }}>
                {period}
              </span>
              <span aria-hidden="true" className="opacity-45">·</span>
            </>
          )}
          <span className="font-medium text-[#CBD1DC]">{weekday}</span>
          <span aria-hidden="true" className="opacity-45">·</span>
          <span>{fullDate}</span>
          {tzLabel && (
            <>
              <span aria-hidden="true" className="opacity-45">·</span>
              <span className="font-mono">{tzLabel}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── 12. NIXIE TUBE CLOCK ────────────────────────────────────────────────────
function NixieTube({ digit, compact = false }: { digit: string; compact?: boolean }) {
  return (
    <div
      className={`relative flex flex-col items-center overflow-hidden rounded-t-full rounded-b-[10px] border border-white/15 ${
        compact ? 'h-[78px] w-[42px] sm:h-[96px] sm:w-[50px]' : 'h-[118px] w-[58px] sm:h-[154px] sm:w-[76px]'
      }`}
      style={{
        background:
          'linear-gradient(90deg, rgba(255,255,255,0.08) 0%, rgba(16,12,10,0.88) 28%, rgba(22,14,10,0.92) 72%, rgba(255,255,255,0.12) 100%)',
        boxShadow:
          'inset 0 8px 18px rgba(0,0,0,0.78), inset 0 -10px 22px rgba(255,130,30,0.2), 0 14px 26px rgba(0,0,0,0.45)',
      }}
      aria-hidden="true"
    >
      {/* Subtle dark wire cathode mesh */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(60deg, #000 0px, #000 1px, transparent 1px, transparent 6px), repeating-linear-gradient(-60deg, #000 0px, #000 1px, transparent 1px, transparent 6px)',
        }}
      />
      {/* Glowing vertical glass highlight */}
      <div className="pointer-events-none absolute top-3 bottom-4 left-2 w-[2px] rounded-full bg-white/30 blur-[0.5px]" />

      {/* Warm amber glowing filament digit */}
      <div className="relative z-10 flex flex-1 items-center justify-center">
        <span
          key={digit}
          className={`digit-enter font-mono font-normal leading-none text-[#FF9F43] ${
            compact ? 'text-[38px] sm:text-[48px]' : 'text-[56px] sm:text-[78px]'
          }`}
          style={{
            textShadow:
              '0 0 8px rgba(255,122,26,0.95), 0 0 20px rgba(255,94,0,0.75), 0 0 38px rgba(255,68,0,0.45)',
          }}
        >
          {digit}
        </span>
      </div>

      {/* Ceramic tube socket base */}
      <div className="h-3.5 w-full bg-gradient-to-b from-[#2A2420] to-[#120E0C] border-t border-white/10" />
    </div>
  );
}

export function NixieClock({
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
  const [h, m, s] = time.split(':');

  return (
    <div className="flex w-full flex-col items-center px-2">
      <div
        className="flex flex-col items-center"
        role="img"
        aria-label={`Nixie tube clock showing ${time}${period ? ` ${period}` : ''}`}
      >
        <div className="flex items-end gap-2 sm:gap-3">
          <div className="flex items-end gap-1 sm:gap-1.5">
            <NixieTube digit={h[0]} />
            <NixieTube digit={h[1]} />
          </div>
          <span
            aria-hidden="true"
            className="mb-8 h-2.5 w-2.5 rounded-full bg-[#FF8C24] shadow-[0_0_12px_rgba(255,115,0,0.9)]"
          />
          <div className="flex items-end gap-1 sm:gap-1.5">
            <NixieTube digit={m[0]} />
            <NixieTube digit={m[1]} />
          </div>
          {showSeconds && (
            <>
              <span
                aria-hidden="true"
                className="mb-6 hidden h-2 w-2 rounded-full bg-[#FF8C24] shadow-[0_0_10px_rgba(255,115,0,0.85)] sm:block"
              />
              <div className="hidden items-end gap-1 sm:flex">
                <NixieTube digit={s[0]} compact />
                <NixieTube digit={s[1]} compact />
              </div>
            </>
          )}
        </div>

        {/* Walnut & brass electronics plinth */}
        <div
          className="mt-1 h-6 w-full min-w-[290px] max-w-[540px] rounded-[10px] border border-[#5B3D24]/60 px-4 flex items-center justify-between"
          style={{
            background: 'linear-gradient(180deg, #5C3C24 0%, #382213 55%, #1E120A 100%)',
            boxShadow: '0 16px 30px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,220,175,0.2)',
          }}
        >
          <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-[#E6B88A]/75">
            {period ?? '24H'}
          </span>
          <span className="text-[10px] text-[#E6B88A]/65">
            {showSeconds ? `${s}s` : weekday.slice(0, 3).toUpperCase()}
          </span>
        </div>

        <p className="mt-6 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[14px] text-[#5B616E] dark:text-[#959CA8]">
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
    </div>
  );
}
