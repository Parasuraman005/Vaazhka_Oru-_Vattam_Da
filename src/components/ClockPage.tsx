import { useEffect, useRef, useState } from 'react';
import type { TimeFormat } from '../types';
import { formatClockParts, formatDateLine } from '../utils/time';

interface ClockPageProps {
  timeFormat: TimeFormat;
  onChangeTimeFormat: (format: TimeFormat) => void;
}

const C = 220; // Exact geometric center of the 440x440 dial
const TICK_INDICES = Array.from({ length: 60 }, (_, i) => i);

// Mathematically positioned numerals 1–12 around radius 141
const NUMERALS = Array.from({ length: 12 }, (_, idx) => {
  const value = idx === 0 ? 12 : idx;
  const angleRad = ((idx * 30 - 90) * Math.PI) / 180;
  const radius = 140;
  return {
    value,
    x: C + radius * Math.cos(angleRad),
    y: C + radius * Math.sin(angleRad),
  };
});

function getTimezoneLabel(date: Date): string {
  try {
    const parts = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' }).formatToParts(date);
    return parts.find((p) => p.type === 'timeZoneName')?.value ?? '';
  } catch {
    return '';
  }
}

export function ClockPage({ timeFormat, onChangeTimeFormat }: ClockPageProps) {
  const [now, setNow] = useState<Date>(() => new Date());

  // Refs for both visible hands and their screen-space-offset directional shadows
  const hourHandRef = useRef<SVGGElement | null>(null);
  const hourShadowRef = useRef<SVGGElement | null>(null);
  const minuteHandRef = useRef<SVGGElement | null>(null);
  const minuteShadowRef = useRef<SVGGElement | null>(null);
  const secondHandRef = useRef<SVGGElement | null>(null);
  const secondShadowRef = useRef<SVGGElement | null>(null);
  const lastDisplayedSecondRef = useRef<number>(-1);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let frameId = 0;

    const updateClock = () => {
      const current = new Date();
      const ms = current.getMilliseconds();
      const sec = current.getSeconds();
      const min = current.getMinutes();
      const hr = current.getHours() % 12;

      const smoothSec = prefersReducedMotion ? sec : sec + ms / 1000;
      const smoothMin = min + smoothSec / 60;
      const smoothHr = hr + smoothMin / 60;

      const secondAngle = smoothSec * 6;
      const minuteAngle = smoothMin * 6;
      const hourAngle = smoothHr * 30;

      const hrRot = `rotate(${hourAngle} ${C} ${C})`;
      const minRot = `rotate(${minuteAngle} ${C} ${C})`;
      const secRot = `rotate(${secondAngle} ${C} ${C})`;

      hourHandRef.current?.setAttribute('transform', hrRot);
      hourShadowRef.current?.setAttribute('transform', hrRot);
      minuteHandRef.current?.setAttribute('transform', minRot);
      minuteShadowRef.current?.setAttribute('transform', minRot);
      secondHandRef.current?.setAttribute('transform', secRot);
      secondShadowRef.current?.setAttribute('transform', secRot);

      if (sec !== lastDisplayedSecondRef.current) {
        lastDisplayedSecondRef.current = sec;
        setNow(current);
      }

      frameId = window.requestAnimationFrame(updateClock);
    };

    frameId = window.requestAnimationFrame(updateClock);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const { time, period } = formatClockParts(now, timeFormat);
  const { weekday, fullDate } = formatDateLine(now);
  const tzLabel = getTimezoneLabel(now);

  // Initial angles for immediate accurate first paint
  const initSec = now.getSeconds() + now.getMilliseconds() / 1000;
  const initMin = now.getMinutes() + initSec / 60;
  const initHr = (now.getHours() % 12) + initMin / 60;
  const initHrRot = `rotate(${initHr * 30} ${C} ${C})`;
  const initMinRot = `rotate(${initMin * 6} ${C} ${C})`;
  const initSecRot = `rotate(${initSec * 6} ${C} ${C})`;

  // Geometry paths for faceted Dauphine hour and minute hands
  const hourSilhouette = `M ${C} ${C - 98} L ${C + 9.5} ${C - 16} L ${C + 6} ${C + 24} L ${C} ${C + 29} L ${C - 6} ${C + 24} L ${C - 9.5} ${C - 16} Z`;
  const hourLeftFacet = `M ${C} ${C - 98} L ${C} ${C + 29} L ${C - 6} ${C + 24} L ${C - 9.5} ${C - 16} Z`;
  const hourRightFacet = `M ${C} ${C - 98} L ${C + 9.5} ${C - 16} L ${C + 6} ${C + 24} L ${C} ${C + 29} Z`;

  const minuteSilhouette = `M ${C} ${C - 150} L ${C + 7.2} ${C - 14} L ${C + 4.8} ${C + 30} L ${C} ${C + 35} L ${C - 4.8} ${C + 30} L ${C - 7.2} ${C - 14} Z`;
  const minuteLeftFacet = `M ${C} ${C - 150} L ${C} ${C + 35} L ${C - 4.8} ${C + 30} L ${C - 7.2} ${C - 14} Z`;
  const minuteRightFacet = `M ${C} ${C - 150} L ${C + 7.2} ${C - 14} L ${C + 4.8} ${C + 30} L ${C} ${C + 35} Z`;

  return (
    <section
      aria-label="Analog and digital clock"
      className="flex w-full flex-col items-center"
    >
      {/* Realistic Manufactured Analog Clock */}
      <div className="relative aspect-square w-full max-w-[320px] sm:max-w-[388px]">
        <svg
          viewBox="0 0 440 440"
          role="img"
          aria-label={`Analog clock showing ${time}${period ? ` ${period}` : ''}`}
          className="h-full w-full select-none"
          style={{
            filter:
              'drop-shadow(0 18px 34px var(--clock-case-shadow)) drop-shadow(0 5px 10px var(--clock-case-ambient))',
          }}
        >
          <defs>
            {/* Outer polished metallic bezel */}
            <linearGradient id="bezelOuter" x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" style={{ stopColor: 'var(--clock-bezel-hi)' }} />
              <stop offset="28%" style={{ stopColor: 'var(--clock-bezel-mid)' }} />
              <stop offset="56%" style={{ stopColor: 'var(--clock-bezel-hi)' }} />
              <stop offset="82%" style={{ stopColor: 'var(--clock-bezel-low)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--clock-bezel-edge)' }} />
            </linearGradient>

            {/* Inner sloped bezel chamfer (reversed angle for rounded 3D lip) */}
            <linearGradient id="bezelInner" x1="85%" y1="88%" x2="15%" y2="12%">
              <stop offset="0%" style={{ stopColor: 'var(--clock-bezel-hi)' }} />
              <stop offset="45%" style={{ stopColor: 'var(--clock-bezel-mid)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--clock-bezel-edge)' }} />
            </linearGradient>

            {/* Sloping inner wall (rehaut) creating physical dial depth */}
            <linearGradient id="rehautWall" x1="20%" y1="12%" x2="80%" y2="88%">
              <stop offset="0%" style={{ stopColor: 'var(--clock-rehaut-top)' }} />
              <stop offset="55%" style={{ stopColor: 'var(--clock-rehaut-bot)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--clock-rehaut-top)' }} />
            </linearGradient>

            {/* Subtle concave main dial face */}
            <radialGradient id="dialSurface" cx="44%" cy="38%" r="64%">
              <stop offset="0%" style={{ stopColor: 'var(--clock-dial-center)' }} />
              <stop offset="72%" style={{ stopColor: 'var(--clock-dial-mid)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--clock-dial-edge)' }} />
            </radialGradient>

            {/* Recessed subtle inner sector dial */}
            <radialGradient id="innerDialSurface" cx="46%" cy="42%" r="62%">
              <stop offset="0%" style={{ stopColor: 'var(--clock-inner-dial-center)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--clock-inner-dial-edge)' }} />
            </radialGradient>

            {/* Inner bezel overhang shadow */}
            <radialGradient id="dialEdgeShadow" cx="50%" cy="50%" r="50%">
              <stop offset="86%" stopColor="transparent" />
              <stop offset="96%" style={{ stopColor: 'var(--clock-shadow-color)' }} stopOpacity="0.24" />
              <stop offset="100%" style={{ stopColor: 'var(--clock-shadow-color)' }} stopOpacity="0.52" />
            </radialGradient>

            {/* Central pivot metallic cap */}
            <radialGradient id="capMetal" cx="35%" cy="32%" r="70%">
              <stop offset="0%" style={{ stopColor: 'var(--clock-bezel-hi)' }} />
              <stop offset="60%" style={{ stopColor: 'var(--clock-cap-outer)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--clock-cap-inner)' }} />
            </radialGradient>

            {/* Soft sapphire crystal glass reflection */}
            <linearGradient id="crystalGlare" x1="15%" y1="5%" x2="72%" y2="68%">
              <stop offset="0%" stopColor="#FFFFFF" style={{ stopOpacity: 'var(--clock-glass-opacity)' }} />
              <stop offset="44%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* Soft Gaussian blurs for hand shadows */}
            <filter id="hourShadowBlur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.1" />
            </filter>
            <filter id="minuteShadowBlur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.6" />
            </filter>
            <filter id="secondShadowBlur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.2" />
            </filter>

            {/* Clip path for crystal glare inside dial aperture */}
            <clipPath id="dialClip">
              <circle cx={C} cy={C} r="186" />
            </clipPath>
          </defs>

          {/* 1. Outer Metallic Case & Bezel */}
          <circle cx={C} cy={C} r="215" fill="url(#bezelOuter)" />
          <circle
            cx={C}
            cy={C}
            r="214.2"
            fill="none"
            stroke="var(--clock-bezel-edge)"
            strokeOpacity="0.45"
            strokeWidth="1"
          />

          {/* Rounded stepped inner bezel lip */}
          <circle cx={C} cy={C} r="204" fill="url(#bezelInner)" />

          {/* Fine hairline bevel groove */}
          <circle
            cx={C}
            cy={C}
            r="195"
            fill="none"
            stroke="var(--clock-bezel-edge)"
            strokeOpacity="0.35"
            strokeWidth="0.9"
          />

          {/* Recessed inner rehaut ring */}
          <circle cx={C} cy={C} r="194" fill="url(#rehautWall)" />

          {/* 2. Main Clock Face (Ivory in Light, Deep Charcoal in Dark) */}
          <circle cx={C} cy={C} r="186" fill="url(#dialSurface)" />

          {/* Subtle recessed inner dial with realistic edge step */}
          <circle cx={C} cy={C} r="106" fill="url(#innerDialSurface)" />
          <circle
            cx={C}
            cy={C}
            r="106"
            fill="none"
            stroke="var(--clock-inner-ring)"
            strokeWidth="1.2"
          />
          <circle
            cx={C}
            cy={C}
            r="104.5"
            fill="none"
            stroke="var(--clock-inner-hi)"
            strokeWidth="0.7"
          />
          {/* Subtle decorative inner crosshair ring */}
          <circle
            cx={C}
            cy={C}
            r="98"
            fill="none"
            stroke="var(--clock-track)"
            strokeWidth="0.55"
            strokeOpacity="0.6"
          />

          {/* Outer precision railway minute track */}
          <circle
            cx={C}
            cy={C}
            r="180.5"
            fill="none"
            stroke="var(--clock-track)"
            strokeWidth="0.75"
          />
          <circle
            cx={C}
            cy={C}
            r="167.5"
            fill="none"
            stroke="var(--clock-track)"
            strokeWidth="0.75"
          />

          {/* Subtle overhanging bezel shadow on dial perimeter */}
          <circle cx={C} cy={C} r="186" fill="url(#dialEdgeShadow)" pointerEvents="none" />

          {/* 3. 60 Minute Markers & Prominent Applied 5-Minute Hour Markers */}
          <g>
            {TICK_INDICES.map((index) => {
              const isHour = index % 5 === 0;
              const isQuarter = index % 15 === 0;
              const angle = index * 6;

              if (isHour) {
                const halfW = isQuarter ? 2.6 : 1.9;
                const topY = C - 180;
                const bottomY = isQuarter ? C - 157 : C - 161;
                return (
                  <g key={index} transform={`rotate(${angle} ${C} ${C})`}>
                    {/* Subtle applied marker base shadow */}
                    <rect
                      x={C - halfW + 0.6}
                      y={topY + 0.9}
                      width={halfW * 2}
                      height={bottomY - topY}
                      rx="0.9"
                      fill="var(--clock-shadow-color)"
                      opacity="0.35"
                    />
                    {/* Metallic faceted applied hour baton */}
                    <rect
                      x={C - halfW}
                      y={topY}
                      width={halfW * 2}
                      height={bottomY - topY}
                      rx="0.9"
                      fill="var(--clock-marker-lo)"
                    />
                    {/* Left bevel highlight */}
                    <rect
                      x={C - halfW}
                      y={topY}
                      width={halfW}
                      height={bottomY - topY}
                      rx="0.5"
                      fill="var(--clock-marker-hi)"
                    />
                  </g>
                );
              }

              return (
                <line
                  key={index}
                  x1={C}
                  y1={C - 179}
                  x2={C}
                  y2={C - 169}
                  transform={`rotate(${angle} ${C} ${C})`}
                  stroke="var(--clock-tick-min)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              );
            })}
          </g>

          {/* 4. Crisp Numbers 1–12 with accurate circular spacing */}
          <g
            fill="var(--clock-numeral)"
            className="font-sans"
            style={{
              fontSize: '23px',
              fontWeight: 500,
              letterSpacing: '-0.02em',
            }}
          >
            {NUMERALS.map(({ value, x, y }) => (
              <text
                key={value}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {value}
              </text>
            ))}
          </g>

          {/* 5. Directional Screen-Space Hand Shadows (stay anchored to top-left light source) */}
          <g transform="translate(2.5, 4)" opacity="0.55" filter="url(#hourShadowBlur)">
            <g ref={hourShadowRef} transform={initHrRot}>
              <path d={hourSilhouette} fill="var(--clock-shadow-color)" />
            </g>
          </g>

          <g transform="translate(3.5, 5.5)" opacity="0.5" filter="url(#minuteShadowBlur)">
            <g ref={minuteShadowRef} transform={initMinRot}>
              <path d={minuteSilhouette} fill="var(--clock-shadow-color)" />
            </g>
          </g>

          <g transform="translate(4.5, 7)" opacity="0.46" filter="url(#secondShadowBlur)">
            <g ref={secondShadowRef} transform={initSecRot}>
              <line
                x1={C}
                y1={C + 46}
                x2={C}
                y2={C - 168}
                stroke="var(--clock-shadow-color)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx={C} cy={C + 34} r="5.5" fill="var(--clock-shadow-color)" />
            </g>
          </g>

          {/* 6. Hour Hand — Short, thick, faceted Dauphine shape */}
          <g ref={hourHandRef} transform={initHrRot}>
            <path d={hourLeftFacet} fill="var(--clock-hand-hi)" />
            <path d={hourRightFacet} fill="var(--clock-hand-lo)" />
            {/* Subtle luminous center channel */}
            <line
              x1={C}
              y1={C - 26}
              x2={C}
              y2={C - 72}
              stroke="var(--clock-hand-lume)"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.72"
            />
          </g>

          {/* 7. Minute Hand — Longer, moderately thick, faceted Dauphine shape */}
          <g ref={minuteHandRef} transform={initMinRot}>
            <path d={minuteLeftFacet} fill="var(--clock-hand-hi)" />
            <path d={minuteRightFacet} fill="var(--clock-hand-lo)" />
            {/* Subtle luminous center channel */}
            <line
              x1={C}
              y1={C - 26}
              x2={C}
              y2={C - 116}
              stroke="var(--clock-hand-lume)"
              strokeWidth="1.3"
              strokeLinecap="round"
              opacity="0.7"
            />
          </g>

          {/* 8. Second Hand — Thin, elegant, distinct with counterweight ring */}
          <g ref={secondHandRef} transform={initSecRot}>
            {/* Main tapered sweep shaft */}
            <line
              x1={C}
              y1={C + 46}
              x2={C}
              y2={C - 169}
              stroke="var(--clock-second)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Thin highlight spine */}
            <line
              x1={C - 0.35}
              y1={C + 44}
              x2={C - 0.35}
              y2={C - 166}
              stroke="var(--clock-second-hi)"
              strokeWidth="0.6"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* Counterweight pierced disc */}
            <circle
              cx={C}
              cy={C + 34}
              r="5.6"
              fill="var(--clock-second)"
            />
            <circle
              cx={C}
              cy={C + 34}
              r="2.2"
              fill="url(#innerDialSurface)"
            />
            {/* Delicate luminous pip near tip */}
            <circle
              cx={C}
              cy={C - 134}
              r="2.4"
              fill="var(--clock-second)"
            />
            <circle
              cx={C}
              cy={C - 134}
              r="1.0"
              fill="var(--clock-hand-lume)"
              opacity="0.85"
            />
          </g>

          {/* 9. Realistic Stacked Central Pivot Cap */}
          <circle
            cx={C + 0.8}
            cy={C + 1.4}
            r="11.5"
            fill="var(--clock-shadow-color)"
            opacity="0.45"
          />
          <circle cx={C} cy={C} r="11" fill="url(#capMetal)" />
          <circle
            cx={C}
            cy={C}
            r="8.8"
            fill="none"
            stroke="var(--clock-bezel-edge)"
            strokeOpacity="0.4"
            strokeWidth="0.7"
          />
          <circle cx={C} cy={C} r="6.2" fill="var(--clock-second)" />
          <circle cx={C} cy={C} r="2.8" fill="url(#capMetal)" />
          {/* Tiny specular pinpoint */}
          <circle cx={C - 0.9} cy={C - 0.9} r="0.9" fill="#FFFFFF" opacity="0.8" />

          {/* 10. Subtle Domed Sapphire Crystal Glare */}
          <g clipPath="url(#dialClip)" pointerEvents="none">
            <ellipse
              cx={C - 48}
              cy={C - 72}
              rx="185"
              ry="120"
              transform={`rotate(-24 ${C - 48} ${C - 72})`}
              fill="url(#crystalGlare)"
            />
          </g>
        </svg>
      </div>

      {/* Synchronized Digital Time Display (HH:MM:SS) */}
      <div className="mt-8 flex flex-col items-center text-center sm:mt-10">
        <div
          aria-live="off"
          className="flex items-baseline justify-center gap-2.5"
        >
          <span className="tabular-time text-[clamp(2.5rem,7vw,3.85rem)] leading-none font-medium tracking-[-0.03em] text-[#111318] dark:text-[#F2F4F7]">
            {time}
          </span>
          {period && (
            <span className="font-mono text-[16px] font-medium tracking-[0.06em] text-[#5B616E] sm:text-[18px] dark:text-[#959CA8]">
              {period}
            </span>
          )}
        </div>

        {/* Date and Day */}
        <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[14px] text-[#5B616E] sm:text-[15px] dark:text-[#959CA8]">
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

        {/* 12-hour / 24-hour segmented switch */}
        <div
          role="group"
          aria-label="Time format"
          className="mt-7 inline-flex items-center rounded-lg border border-[#E2E5EA] bg-[#ECEEF2] p-1 transition-colors duration-200 dark:border-[#242933] dark:bg-[#14161B]"
        >
          <button
            type="button"
            aria-pressed={timeFormat === '12h'}
            onClick={() => onChangeTimeFormat('12h')}
            className={`min-h-[36px] rounded-md px-4 text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] dark:focus-visible:outline-[#F05242] ${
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
            className={`min-h-[36px] rounded-md px-4 text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D93829] dark:focus-visible:outline-[#F05242] ${
              timeFormat === '24h'
                ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.08)] dark:bg-[#232732] dark:text-[#F2F4F7] dark:shadow-none'
                : 'text-[#5B616E] hover:text-[#111318] dark:text-[#959CA8] dark:hover:text-[#F2F4F7]'
            }`}
          >
            24-hour
          </button>
        </div>
      </div>
    </section>
  );
}
