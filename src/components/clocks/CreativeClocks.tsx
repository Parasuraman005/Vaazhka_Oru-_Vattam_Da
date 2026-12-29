import { useEffect, useRef } from 'react';
import type { NeonPalette, ParticleDensity, TimeFormat } from '../../types';
import { formatClockParts, formatDateLine } from '../../utils/time';
import { NEON_PALETTES } from './neonPalettes';

// ── 13. LIQUID CLOCK ────────────────────────────────────────────────────────
export function LiquidClock({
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
      <div className="clock-circle-solo relative flex aspect-square items-center justify-center">
        {/* Outer soft ambient chrome reflection */}
        <div
          aria-hidden="true"
          className="liquid-blob absolute inset-2 opacity-40 blur-2xl"
          style={{
            background:
              'linear-gradient(135deg, #E2E8F0 0%, #64748B 45%, #38BDF8 100%)',
          }}
        />
        {/* Reflective molten mercury body */}
        <div
          className="liquid-blob relative flex h-full w-full flex-col items-center justify-center border border-white/50 px-6 text-center"
          style={{
            background:
              'radial-gradient(circle at 30% 26%, #FFFFFF 0%, #D9E2EC 26%, #6B7C93 64%, #1F2937 100%)',
            boxShadow:
              'inset -16px -22px 38px rgba(15,23,42,0.45), inset 14px 16px 32px rgba(255,255,255,0.85), 0 26px 48px rgba(15,23,42,0.28)',
          }}
        >
          {/* Top specular liquid highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-9 left-14 h-12 w-24 -rotate-24 rounded-full bg-white/65 blur-md"
          />
          <span
            key={display}
            className="morph-digit-in tabular-time relative z-10 text-[clamp(2.4rem,8vw,3.4rem)] leading-none font-semibold tracking-[-0.04em] text-[#0F172A]"
            style={{
              textShadow: '0 2px 10px rgba(255,255,255,0.55)',
            }}
          >
            {display}
          </span>
          {period && (
            <span className="relative z-10 mt-2 font-mono text-[12px] font-semibold tracking-[0.18em] text-[#1E293B]/75">
              {period}
            </span>
          )}
          <span className="relative z-10 mt-2 text-[12px] text-[#1E293B]/75">
            {weekday} · {fullDate}
          </span>
          {tzLabel && (
            <span className="relative z-10 mt-0.5 font-mono text-[11px] text-[#334155]/70">
              {tzLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── 14. PARTICLE CLOCK (Live HTML5 Canvas) ──────────────────────────────────
export function ParticleClock({
  now,
  timeFormat,
  showSeconds,
  palette,
  density,
  tzLabel,
}: {
  now: Date;
  timeFormat: TimeFormat;
  showSeconds: boolean;
  palette: NeonPalette;
  density: ParticleDensity;
  tzLabel: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { time, period } = formatClockParts(now, timeFormat);
  const { weekday, fullDate } = formatDateLine(now);
  const display = showSeconds ? time : time.slice(0, 5);
  const p = NEON_PALETTES[palette];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 560;
    const height = 220;
    canvas.width = width;
    canvas.height = height;

    // Sample text onto offscreen canvas to place particles on digits
    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const offCtx = off.getContext('2d');
    if (!offCtx) return;

    offCtx.fillStyle = '#FFFFFF';
    offCtx.textAlign = 'center';
    offCtx.textBaseline = 'middle';
    const fontSize = display.length > 5 ? 104 : 132;
    offCtx.font = `600 ${fontSize}px "IBM Plex Mono", monospace`;
    offCtx.fillText(display, width / 2, height / 2);

    const img = offCtx.getImageData(0, 0, width, height).data;
    const step = density === 'high' ? 4 : density === 'low' ? 8 : 6;
    const dotSize = density === 'high' ? 1.7 : density === 'low' ? 2.6 : 2.1;

    ctx.clearRect(0, 0, width, height);

    // Subtle dark backing gradient
    const bg = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, width / 1.8);
    bg.addColorStop(0, '#101522');
    bg.addColorStop(1, '#07090F');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Deterministic gentle shimmer phase from current seconds
    const seed = now.getSeconds() * 0.7;

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const alpha = img[(y * width + x) * 4 + 3];
        if (alpha > 140) {
          const jitterX = Math.sin(x * 0.13 + seed) * 0.7;
          const jitterY = Math.cos(y * 0.17 + seed) * 0.7;
          const useAlt = (x + y) % 3 === 0;
          ctx.fillStyle = useAlt ? p.secondary : p.primary;
          ctx.beginPath();
          ctx.arc(x + jitterX, y + jitterY, dotSize, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }, [display, density, now, p.primary, p.secondary]);

  return (
    <div className="flex w-full flex-col items-center px-2">
      <div
        className="clock-wide-stage relative overflow-hidden rounded-[22px] border border-[#222836] bg-[#07090F] shadow-[0_24px_48px_rgba(0,0,0,0.4)]"
        role="img"
        aria-label={`Particle clock showing ${display}${period ? ` ${period}` : ''}`}
      >
        <canvas
          ref={canvasRef}
          className="block h-auto w-full"
        />
        <div className="flex flex-wrap items-center justify-center gap-2 border-t border-white/[0.07] py-3.5 text-[12px] text-[#8D97AB]">
          {period && (
            <>
              <span className="font-mono font-semibold" style={{ color: p.primary }}>
                {period}
              </span>
              <span aria-hidden="true" className="opacity-40">·</span>
            </>
          )}
          <span className="font-medium text-[#D8DEE9]">{weekday}</span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <span>{fullDate}</span>
          {tzLabel && (
            <>
              <span aria-hidden="true" className="opacity-40">·</span>
              <span className="font-mono">{tzLabel}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── 15. MORPHING CLOCK ──────────────────────────────────────────────────────
export function MorphingClock({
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
    <div className="flex w-full flex-col items-center px-2 py-6">
      <div className="flex items-baseline justify-center">
        {display.split('').map((ch, idx) => (
          <span
            key={`${idx}-${ch}`}
            className={`tabular-time inline-block text-[clamp(3.1rem,min(15vw,26dvh),11.5rem)] leading-none font-semibold tracking-[-0.05em] text-[#111318] dark:text-[#F2F4F7] ${
              ch === ':' ? 'mx-0.5 opacity-35 sm:mx-1.5' : 'morph-digit-in'
            }`}
          >
            {ch}
          </span>
        ))}
        {period && (
          <span className="ml-2.5 self-end pb-2 font-mono text-[14px] font-semibold tracking-[0.14em] text-[#5B616E] sm:ml-4 sm:pb-4 sm:text-[18px] dark:text-[#959CA8]">
            {period}
          </span>
        )}
      </div>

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

// ── 16. CIRCULAR PROGRESS CLOCK ─────────────────────────────────────────────
export function CircularProgressClock({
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

  const sec = now.getSeconds() + now.getMilliseconds() / 1000;
  const min = now.getMinutes() + sec / 60;
  const hr = (now.getHours() % 12) + min / 60;

  const rings = [
    { label: 'Hours', r: 162, progress: hr / 12, color: '#D93829', width: 12 },
    { label: 'Minutes', r: 140, progress: min / 60, color: '#2563EB', width: 12 },
    { label: 'Seconds', r: 118, progress: sec / 60, color: '#10B981', width: 12 },
  ];

  return (
    <div className="flex w-full flex-col items-center">
      <div className="clock-circle-solo relative aspect-square">
        <svg viewBox="0 0 380 380" className="h-full w-full select-none" role="img" aria-label={`Progress rings clock showing ${display}`}>
          {rings.map((ring) => {
            const circ = 2 * Math.PI * ring.r;
            return (
              <g key={ring.label}>
                <circle
                  cx="190"
                  cy="190"
                  r={ring.r}
                  fill="none"
                  strokeWidth={ring.width}
                  className="stroke-[#E5E8EE] dark:stroke-[#1C2029]"
                />
                <circle
                  cx="190"
                  cy="190"
                  r={ring.r}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={ring.width}
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - ring.progress)}
                  transform="rotate(-90 190 190)"
                />
              </g>
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="tabular-time text-[clamp(1.9rem,5.5vw,2.5rem)] leading-none font-semibold tracking-[-0.03em] text-[#111318] dark:text-[#F2F4F7]">
            {display}
          </span>
          {period && (
            <span className="mt-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#5B616E] dark:text-[#959CA8]">
              {period}
            </span>
          )}
          <span className="mt-2 text-[12px] text-[#5B616E] dark:text-[#959CA8]">
            {weekday.slice(0, 3)} · {fullDate}
          </span>
          {tzLabel && (
            <span className="mt-0.5 font-mono text-[10px] text-[#7A818F] dark:text-[#6F7685]">
              {tzLabel}
            </span>
          )}
        </div>
      </div>

      {/* Subtle Ring Legend */}
      <div className="mt-5 flex items-center gap-4 text-[12px] text-[#5B616E] dark:text-[#959CA8]">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#D93829]" aria-hidden="true" />
          Hours
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#2563EB]" aria-hidden="true" />
          Minutes
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
          Seconds
        </span>
      </div>
    </div>
  );
}
