import { useId } from 'react';
import type { ClockStyle } from '../../types';

interface AnalogClockVariantProps {
  style: Extract<
    ClockStyle,
    'classic' | 'skeleton' | 'wooden' | 'roman' | 'bauhaus' | 'railway' | 'glass'
  >;
  hourAngle: number;
  minuteAngle: number;
  secondAngle: number;
  showSeconds: boolean;
  ariaLabel: string;
}

const C = 220;
const TICKS = Array.from({ length: 60 }, (_, i) => i);
const ARABIC = Array.from({ length: 12 }, (_, idx) => {
  const value = idx === 0 ? 12 : idx;
  const rad = ((idx * 30 - 90) * Math.PI) / 180;
  return { value, x: C + 140 * Math.cos(rad), y: C + 140 * Math.sin(rad) };
});

const ROMAN_LIST = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
const ROMAN = ROMAN_LIST.map((value, idx) => {
  const rad = ((idx * 30 - 90) * Math.PI) / 180;
  return { value, angle: idx * 30, x: C + 138 * Math.cos(rad), y: C + 138 * Math.sin(rad) };
});

function buildGearPath(cx: number, cy: number, outerR: number, innerR: number, teeth: number): string {
  const points: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a1 = i * step;
    const a2 = a1 + step * 0.22;
    const a3 = a1 + step * 0.45;
    const a4 = a1 + step * 0.68;
    points.push(`${i === 0 ? 'M' : 'L'} ${(cx + innerR * Math.cos(a1)).toFixed(2)} ${(cy + innerR * Math.sin(a1)).toFixed(2)}`);
    points.push(`L ${(cx + outerR * Math.cos(a2)).toFixed(2)} ${(cy + outerR * Math.sin(a2)).toFixed(2)}`);
    points.push(`L ${(cx + outerR * Math.cos(a3)).toFixed(2)} ${(cy + outerR * Math.sin(a3)).toFixed(2)}`);
    points.push(`L ${(cx + innerR * Math.cos(a4)).toFixed(2)} ${(cy + innerR * Math.sin(a4)).toFixed(2)}`);
  }
  points.push('Z');
  return points.join(' ');
}

const GEAR_LARGE = buildGearPath(220, 220, 74, 65, 24);
const GEAR_TOP = buildGearPath(172, 162, 46, 39, 16);
const GEAR_RIGHT = buildGearPath(286, 232, 38, 32, 14);
const GEAR_ESC = buildGearPath(210, 300, 30, 24, 12);

export function AnalogClockVariant({
  style,
  hourAngle,
  minuteAngle,
  secondAngle,
  showSeconds,
  ariaLabel,
}: AnalogClockVariantProps) {
  const uid = useId().replace(/:/g, '');
  const hrRot = `rotate(${hourAngle} ${C} ${C})`;
  const minRot = `rotate(${minuteAngle} ${C} ${C})`;
  const secRot = `rotate(${secondAngle} ${C} ${C})`;

  // ── 5. SKELETON MECHANICAL CLOCK ──────────────────────────────────────────
  if (style === 'skeleton') {
    return (
      <svg
        viewBox="0 0 440 440"
        role="img"
        aria-label={ariaLabel}
        className="h-full w-full select-none"
        style={{ filter: 'drop-shadow(0 20px 36px rgba(0,0,0,0.45))' }}
      >
        <defs>
          <linearGradient id={`skBezel-${uid}`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#9FA6B3" />
            <stop offset="30%" stopColor="#3B414D" />
            <stop offset="65%" stopColor="#7C8390" />
            <stop offset="100%" stopColor="#1A1D24" />
          </linearGradient>
          <radialGradient id={`skDepth-${uid}`} cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#1D2028" />
            <stop offset="70%" stopColor="#0E1015" />
            <stop offset="100%" stopColor="#06070A" />
          </radialGradient>
          <linearGradient id={`brass-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5D78E" />
            <stop offset="50%" stopColor="#B8873D" />
            <stop offset="100%" stopColor="#6D4C1E" />
          </linearGradient>
          <linearGradient id={`steel-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E6EAF0" />
            <stop offset="55%" stopColor="#8E96A5" />
            <stop offset="100%" stopColor="#434854" />
          </linearGradient>
        </defs>
        <circle cx={C} cy={C} r="215" fill={`url(#skBezel-${uid})`} />
        <circle cx={C} cy={C} r="200" fill="#101218" />
        <circle cx={C} cy={C} r="190" fill={`url(#skDepth-${uid})`} />

        {/* Rotating Exposed Gears */}
        <g opacity="0.92">
          <g className="spin-cw-slow">
            <path d={GEAR_LARGE} fill={`url(#brass-${uid})`} opacity="0.6" />
            <circle cx={C} cy={C} r="52" fill="#0B0D12" />
            <circle cx={C} cy={C} r="52" fill="none" stroke={`url(#brass-${uid})`} strokeWidth="5" />
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <line key={a} x1={C} y1={C} x2={C} y2={C - 52} transform={`rotate(${a} ${C} ${C})`} stroke={`url(#brass-${uid})`} strokeWidth="4" />
            ))}
          </g>
          <g className="spin-ccw-slow">
            <path d={GEAR_TOP} fill={`url(#steel-${uid})`} opacity="0.85" />
            <circle cx="172" cy="162" r="24" fill="#0B0D12" />
            <circle cx="172" cy="162" r="24" fill="none" stroke={`url(#steel-${uid})`} strokeWidth="4" />
            <circle cx="172" cy="162" r="5" fill="#B84B6E" />
          </g>
          <g className="spin-cw-med">
            <path d={GEAR_RIGHT} fill={`url(#brass-${uid})`} opacity="0.9" />
            <circle cx="286" cy="232" r="16" fill="#0B0D12" />
            <circle cx="286" cy="232" r="4" fill="#C94A6B" />
          </g>
          <g className="spin-ccw-slow">
            <path d={GEAR_ESC} fill={`url(#steel-${uid})`} opacity="0.85" />
            <circle cx="210" cy="300" r="11" fill="#0B0D12" />
            <circle cx="210" cy="300" r="4.5" fill="#E04F70" />
          </g>
        </g>

        {/* Skeleton Bridge Plates */}
        <path
          d="M 88 220 Q 150 185 220 220 Q 290 255 352 220"
          fill="none"
          stroke={`url(#steel-${uid})`}
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.32"
        />
        <circle cx="122" cy="206" r="4" fill="#E6EAF0" opacity="0.7" />
        <circle cx="318" cy="234" r="4" fill="#E6EAF0" opacity="0.7" />

        {/* Outer Chapter Ring & Floating Markers */}
        <circle cx={C} cy={C} r="186" fill="none" stroke={`url(#brass-${uid})`} strokeWidth="1.5" opacity="0.65" />
        {TICKS.map((i) => {
          const isHr = i % 5 === 0;
          return (
            <line
              key={i}
              x1={C}
              y1={C - 183}
              x2={C}
              y2={isHr ? C - 163 : C - 175}
              transform={`rotate(${i * 6} ${C} ${C})`}
              stroke={isHr ? '#F2D28B' : '#737B8C'}
              strokeWidth={isHr ? 3 : 1}
              strokeLinecap="round"
            />
          );
        })}

        {/* Blued Steel & Gold Hands */}
        <g transform={hrRot}>
          <line x1={C} y1={C + 22} x2={C} y2={C - 102} stroke="#5B9BFF" strokeWidth="9" strokeLinecap="round" />
          <line x1={C} y1={C - 18} x2={C} y2={C - 86} stroke="#0B0F1A" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g transform={minRot}>
          <line x1={C} y1={C + 26} x2={C} y2={C - 150} stroke="#74ADFF" strokeWidth="6" strokeLinecap="round" />
          <line x1={C} y1={C - 22} x2={C} y2={C - 134} stroke="#0B0F1A" strokeWidth="2" strokeLinecap="round" />
        </g>
        {showSeconds && (
          <g transform={secRot}>
            <line x1={C} y1={C + 42} x2={C} y2={C - 168} stroke="#F5C76B" strokeWidth="2" strokeLinecap="round" />
            <circle cx={C} cy={C + 30} r="5" fill="#F5C76B" />
          </g>
        )}
        <circle cx={C} cy={C} r="10" fill={`url(#steel-${uid})`} />
        <circle cx={C} cy={C} r="4.5" fill="#C94A6B" />
      </svg>
    );
  }

  // ── 6. WOODEN MINIMAL CLOCK ───────────────────────────────────────────────
  if (style === 'wooden') {
    return (
      <svg
        viewBox="0 0 440 440"
        role="img"
        aria-label={ariaLabel}
        className="h-full w-full select-none"
        style={{ filter: 'drop-shadow(0 18px 34px rgba(32,18,8,0.28))' }}
      >
        <defs>
          <linearGradient id={`woodRim-${uid}`} x1="12%" y1="10%" x2="88%" y2="90%">
            <stop offset="0%" stopColor="#9A6B44" />
            <stop offset="50%" stopColor="#6B4426" />
            <stop offset="100%" stopColor="#3E2513" />
          </linearGradient>
          <radialGradient id={`woodFace-${uid}`} cx="42%" cy="36%" r="68%">
            <stop offset="0%" stopColor="#C99B6E" />
            <stop offset="60%" stopColor="#9E6E45" />
            <stop offset="100%" stopColor="#6E4728" />
          </radialGradient>
        </defs>
        <circle cx={C} cy={C} r="214" fill={`url(#woodRim-${uid})`} />
        <circle cx={C} cy={C} r="196" fill={`url(#woodFace-${uid})`} />
        {/* Subtle organic wood grain arcs */}
        <g opacity="0.16" fill="none" stroke="#3B210E">
          {Array.from({ length: 18 }, (_, i) => {
            const y = 36 + i * 21;
            return (
              <path
                key={i}
                d={`M 26 ${y} Q 150 ${y + (i % 2 === 0 ? 12 : -10)} 220 ${y + 3} T 414 ${y}`}
                strokeWidth={1.2 + (i % 3) * 0.7}
              />
            );
          })}
        </g>
        <circle cx={C} cy={C} r="196" fill="none" stroke="rgba(40,20,6,0.25)" strokeWidth="2" />
        {/* Carved minimalist hour markers */}
        {Array.from({ length: 12 }, (_, i) => {
          const isQ = i % 3 === 0;
          return (
            <line
              key={i}
              x1={C}
              y1={C - 172}
              x2={C}
              y2={isQ ? C - 146 : C - 156}
              transform={`rotate(${i * 30} ${C} ${C})`}
              stroke="#FAF3E8"
              strokeOpacity="0.88"
              strokeWidth={isQ ? 4 : 2.2}
              strokeLinecap="round"
            />
          );
        })}
        {/* Slim warm-gold & espresso hands */}
        <g transform="translate(2.5, 4)" opacity="0.28">
          <g transform={hrRot}><line x1={C} y1={C + 18} x2={C} y2={C - 98} stroke="#231207" strokeWidth="7" strokeLinecap="round" /></g>
          <g transform={minRot}><line x1={C} y1={C + 22} x2={C} y2={C - 146} stroke="#231207" strokeWidth="4.5" strokeLinecap="round" /></g>
        </g>
        <g transform={hrRot}>
          <line x1={C} y1={C + 18} x2={C} y2={C - 98} stroke="#23140A" strokeWidth="6.5" strokeLinecap="round" />
        </g>
        <g transform={minRot}>
          <line x1={C} y1={C + 22} x2={C} y2={C - 146} stroke="#23140A" strokeWidth="4.2" strokeLinecap="round" />
        </g>
        {showSeconds && (
          <g transform={secRot}>
            <line x1={C} y1={C + 36} x2={C} y2={C - 160} stroke="#F5D9A6" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}
        <circle cx={C} cy={C} r="9" fill="#E8C794" />
        <circle cx={C} cy={C} r="3.5" fill="#23140A" />
      </svg>
    );
  }

  // ── 7. ROMAN NUMERAL LUXURY CLOCK ─────────────────────────────────────────
  if (style === 'roman') {
    return (
      <svg
        viewBox="0 0 440 440"
        role="img"
        aria-label={ariaLabel}
        className="h-full w-full select-none"
        style={{ filter: 'drop-shadow(0 20px 36px rgba(0,0,0,0.4))' }}
      >
        <defs>
          <linearGradient id={`goldBezel-${uid}`} x1="12%" y1="8%" x2="88%" y2="92%">
            <stop offset="0%" stopColor="#FBE5A4" />
            <stop offset="35%" stopColor="#C99B42" />
            <stop offset="68%" stopColor="#F3D687" />
            <stop offset="100%" stopColor="#805C1D" />
          </linearGradient>
          <radialGradient id={`romanDial-${uid}`} cx="46%" cy="38%" r="65%">
            <stop offset="0%" stopColor="#26252B" />
            <stop offset="65%" stopColor="#121216" />
            <stop offset="100%" stopColor="#070709" />
          </radialGradient>
        </defs>
        <circle cx={C} cy={C} r="215" fill={`url(#goldBezel-${uid})`} />
        <circle cx={C} cy={C} r="201" fill="#171410" />
        <circle cx={C} cy={C} r="196" fill={`url(#romanDial-${uid})`} />
        <circle cx={C} cy={C} r="176" fill="none" stroke="#D4AF5E" strokeOpacity="0.45" strokeWidth="1" />
        <circle cx={C} cy={C} r="108" fill="none" stroke="#D4AF5E" strokeOpacity="0.32" strokeWidth="0.9" />
        {TICKS.map((i) => (
          <line
            key={i}
            x1={C}
            y1={C - 175}
            x2={C}
            y2={i % 5 === 0 ? C - 165 : C - 170}
            transform={`rotate(${i * 6} ${C} ${C})`}
            stroke="#D4AF5E"
            strokeOpacity={i % 5 === 0 ? 0.9 : 0.45}
            strokeWidth={i % 5 === 0 ? 1.8 : 0.9}
          />
        ))}
        {/* Serif Roman Numerals */}
        <g
          fill="#F0D28B"
          style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontSize: '23px', fontWeight: 500 }}
        >
          {ROMAN.map(({ value, x, y }) => (
            <text key={value} x={x} y={y} textAnchor="middle" dominantBaseline="central">
              {value}
            </text>
          ))}
        </g>
        {/* Gold Breguet-inspired hands */}
        <g transform={hrRot}>
          <line x1={C} y1={C + 20} x2={C} y2={C - 98} stroke="#F0D28B" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx={C} cy={C - 68} r="7.5" fill="none" stroke="#F0D28B" strokeWidth="2.5" />
        </g>
        <g transform={minRot}>
          <line x1={C} y1={C + 24} x2={C} y2={C - 148} stroke="#F5DDA0" strokeWidth="3.8" strokeLinecap="round" />
          <circle cx={C} cy={C - 110} r="6" fill="none" stroke="#F5DDA0" strokeWidth="2" />
        </g>
        {showSeconds && (
          <g transform={secRot}>
            <line x1={C} y1={C + 38} x2={C} y2={C - 164} stroke="#E4C170" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}
        <circle cx={C} cy={C} r="9" fill={`url(#goldBezel-${uid})`} />
        <circle cx={C} cy={C} r="3" fill="#0B0B0E" />
      </svg>
    );
  }

  // ── 8. BAUHAUS GEOMETRIC CLOCK ────────────────────────────────────────────
  if (style === 'bauhaus') {
    return (
      <svg
        viewBox="0 0 440 440"
        role="img"
        aria-label={ariaLabel}
        className="h-full w-full select-none"
        style={{ filter: 'drop-shadow(0 16px 32px rgba(17,19,24,0.16))' }}
      >
        <circle cx={C} cy={C} r="212" fill="#17191E" />
        <circle cx={C} cy={C} r="198" fill="#F7F5EF" />
        {/* Bauhaus Geometric Accent Blocks */}
        <circle cx="142" cy="148" r="24" fill="#F2B705" opacity="0.92" />
        <rect x="262" y="250" width="44" height="44" fill="#1E5AE0" opacity="0.9" />
        <polygon points="154,300 184,252 214,300" fill="#E03B2E" opacity="0.9" />
        {/* Minimalist geometric hour ticks */}
        {Array.from({ length: 12 }, (_, i) => {
          const isQ = i % 3 === 0;
          if (isQ) {
            return (
              <circle
                key={i}
                cx={C}
                cy={C - 170}
                r="6"
                transform={`rotate(${i * 30} ${C} ${C})`}
                fill={i === 0 ? '#E03B2E' : i === 3 ? '#1E5AE0' : i === 6 ? '#F2B705' : '#17191E'}
              />
            );
          }
          return (
            <line
              key={i}
              x1={C}
              y1={C - 178}
              x2={C}
              y2={C - 160}
              transform={`rotate(${i * 30} ${C} ${C})`}
              stroke="#17191E"
              strokeWidth="2.5"
            />
          );
        })}
        {/* Primary colored hands */}
        <g transform={hrRot}>
          <rect x={C - 6} y={C - 102} width="12" height="122" fill="#1E5AE0" />
        </g>
        <g transform={minRot}>
          <rect x={C - 4} y={C - 152} width="8" height="176" fill="#17191E" />
        </g>
        {showSeconds && (
          <g transform={secRot}>
            <line x1={C} y1={C + 40} x2={C} y2={C - 166} stroke="#E03B2E" strokeWidth="3" />
            <circle cx={C} cy={C - 140} r="7" fill="#F2B705" stroke="#E03B2E" strokeWidth="2" />
          </g>
        )}
        <circle cx={C} cy={C} r="10" fill="#17191E" />
        <circle cx={C} cy={C} r="4" fill="#F7F5EF" />
      </svg>
    );
  }

  // ── 17. RAILWAY STATION CLOCK ─────────────────────────────────────────────
  if (style === 'railway') {
    return (
      <svg
        viewBox="0 0 440 440"
        role="img"
        aria-label={ariaLabel}
        className="h-full w-full select-none"
        style={{ filter: 'drop-shadow(0 18px 34px rgba(17,19,24,0.18))' }}
      >
        <defs>
          <linearGradient id={`rwBezel-${uid}`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#ECEFF2" />
            <stop offset="48%" stopColor="#9DA4AE" />
            <stop offset="100%" stopColor="#5D646E" />
          </linearGradient>
        </defs>
        <circle cx={C} cy={C} r="215" fill={`url(#rwBezel-${uid})`} />
        <circle cx={C} cy={C} r="198" fill="#FFFFFF" />
        {TICKS.map((i) => {
          const isHr = i % 5 === 0;
          return (
            <rect
              key={i}
              x={isHr ? C - 5.5 : C - 1.8}
              y={C - 186}
              width={isHr ? 11 : 3.6}
              height={isHr ? 42 : 16}
              transform={`rotate(${i * 6} ${C} ${C})`}
              fill="#111214"
            />
          );
        })}
        {/* Bold black railway baton hands */}
        <g transform={hrRot}>
          <polygon points={`${C - 10},${C + 36} ${C + 10},${C + 36} ${C + 7.5},${C - 108} ${C - 7.5},${C - 108}`} fill="#111214" />
        </g>
        <g transform={minRot}>
          <polygon points={`${C - 7.5},${C + 44} ${C + 7.5},${C + 44} ${C + 5},${C - 166} ${C - 5},${C - 166}`} fill="#111214" />
        </g>
        {/* Iconic red lollipop second hand */}
        {showSeconds && (
          <g transform={secRot}>
            <line x1={C} y1={C + 44} x2={C} y2={C - 128} stroke="#D9261C" strokeWidth="4.5" />
            <circle cx={C} cy={C - 128} r="14" fill="#D9261C" />
          </g>
        )}
        <circle cx={C} cy={C} r="6" fill={showSeconds ? '#D9261C' : '#111214'} />
      </svg>
    );
  }

  // ── 19. GLASS CLOCK ───────────────────────────────────────────────────────
  if (style === 'glass') {
    return (
      <svg
        viewBox="0 0 440 440"
        role="img"
        aria-label={ariaLabel}
        className="h-full w-full select-none"
        style={{ filter: 'drop-shadow(0 20px 38px rgba(17,24,39,0.18))' }}
      >
        <defs>
          <radialGradient id={`glFace-${uid}`} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.78)" />
            <stop offset="55%" stopColor="rgba(218,230,245,0.34)" />
            <stop offset="100%" stopColor="rgba(170,192,220,0.22)" />
          </radialGradient>
          <linearGradient id={`glRim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
            <stop offset="45%" stopColor="rgba(180,196,216,0.55)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.85)" />
          </linearGradient>
        </defs>
        <circle cx={C} cy={C} r="208" fill={`url(#glFace-${uid})`} stroke={`url(#glRim-${uid})`} strokeWidth="4" />
        <circle cx={C} cy={C} r="190" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
        {/* Floating minimal glass refraction crescent */}
        <path d="M 88 118 A 164 164 0 0 1 322 86 A 196 150 0 0 0 88 118 Z" fill="rgba(255,255,255,0.35)" />
        {/* Floating crisp markers */}
        {Array.from({ length: 12 }, (_, i) => {
          const isQ = i % 3 === 0;
          return (
            <circle
              key={i}
              cx={C}
              cy={C - 166}
              r={isQ ? 5 : 2.6}
              transform={`rotate(${i * 30} ${C} ${C})`}
              className="fill-[#1E293B]/75 dark:fill-white/85"
            />
          );
        })}
        {/* Soft shadows */}
        <g transform="translate(3, 6)" opacity="0.18">
          <g transform={hrRot}><line x1={C} y1={C + 16} x2={C} y2={C - 96} stroke="#0F172A" strokeWidth="6" strokeLinecap="round" /></g>
          <g transform={minRot}><line x1={C} y1={C + 20} x2={C} y2={C - 146} stroke="#0F172A" strokeWidth="4" strokeLinecap="round" /></g>
        </g>
        {/* Minimal metallic floating hands */}
        <g transform={hrRot}>
          <line x1={C} y1={C + 16} x2={C} y2={C - 96} strokeWidth="5.5" strokeLinecap="round" className="stroke-[#1E293B] dark:stroke-[#F1F5F9]" />
        </g>
        <g transform={minRot}>
          <line x1={C} y1={C + 20} x2={C} y2={C - 146} strokeWidth="3.5" strokeLinecap="round" className="stroke-[#1E293B] dark:stroke-[#F1F5F9]" />
        </g>
        {showSeconds && (
          <g transform={secRot}>
            <line x1={C} y1={C + 36} x2={C} y2={C - 160} stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}
        <circle cx={C} cy={C} r="7.5" fill="rgba(255,255,255,0.9)" stroke="#64748B" strokeWidth="1.2" />
      </svg>
    );
  }

  // ── 4. CLASSIC REALISTIC DIAL CLOCK (default) ─────────────────────────────
  const hourSilhouette = `M ${C} ${C - 98} L ${C + 9.5} ${C - 16} L ${C + 6} ${C + 24} L ${C} ${C + 29} L ${C - 6} ${C + 24} L ${C - 9.5} ${C - 16} Z`;
  const hourLeftFacet = `M ${C} ${C - 98} L ${C} ${C + 29} L ${C - 6} ${C + 24} L ${C - 9.5} ${C - 16} Z`;
  const hourRightFacet = `M ${C} ${C - 98} L ${C + 9.5} ${C - 16} L ${C + 6} ${C + 24} L ${C} ${C + 29} Z`;
  const minuteSilhouette = `M ${C} ${C - 150} L ${C + 7.2} ${C - 14} L ${C + 4.8} ${C + 30} L ${C} ${C + 35} L ${C - 4.8} ${C + 30} L ${C - 7.2} ${C - 14} Z`;
  const minuteLeftFacet = `M ${C} ${C - 150} L ${C} ${C + 35} L ${C - 4.8} ${C + 30} L ${C - 7.2} ${C - 14} Z`;
  const minuteRightFacet = `M ${C} ${C - 150} L ${C + 7.2} ${C - 14} L ${C + 4.8} ${C + 30} L ${C} ${C + 35} Z`;

  return (
    <svg
      viewBox="0 0 440 440"
      role="img"
      aria-label={ariaLabel}
      className="h-full w-full select-none"
      style={{
        filter:
          'drop-shadow(0 18px 34px var(--clock-case-shadow)) drop-shadow(0 5px 10px var(--clock-case-ambient))',
      }}
    >
      <defs>
        <linearGradient id={`bezelOuter-${uid}`} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" style={{ stopColor: 'var(--clock-bezel-hi)' }} />
          <stop offset="28%" style={{ stopColor: 'var(--clock-bezel-mid)' }} />
          <stop offset="56%" style={{ stopColor: 'var(--clock-bezel-hi)' }} />
          <stop offset="82%" style={{ stopColor: 'var(--clock-bezel-low)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--clock-bezel-edge)' }} />
        </linearGradient>
        <linearGradient id={`bezelInner-${uid}`} x1="85%" y1="88%" x2="15%" y2="12%">
          <stop offset="0%" style={{ stopColor: 'var(--clock-bezel-hi)' }} />
          <stop offset="45%" style={{ stopColor: 'var(--clock-bezel-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--clock-bezel-edge)' }} />
        </linearGradient>
        <linearGradient id={`rehautWall-${uid}`} x1="20%" y1="12%" x2="80%" y2="88%">
          <stop offset="0%" style={{ stopColor: 'var(--clock-rehaut-top)' }} />
          <stop offset="55%" style={{ stopColor: 'var(--clock-rehaut-bot)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--clock-rehaut-top)' }} />
        </linearGradient>
        <radialGradient id={`dialSurface-${uid}`} cx="44%" cy="38%" r="64%">
          <stop offset="0%" style={{ stopColor: 'var(--clock-dial-center)' }} />
          <stop offset="72%" style={{ stopColor: 'var(--clock-dial-mid)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--clock-dial-edge)' }} />
        </radialGradient>
        <radialGradient id={`innerDialSurface-${uid}`} cx="46%" cy="42%" r="62%">
          <stop offset="0%" style={{ stopColor: 'var(--clock-inner-dial-center)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--clock-inner-dial-edge)' }} />
        </radialGradient>
        <radialGradient id={`dialEdgeShadow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="86%" stopColor="transparent" />
          <stop offset="96%" style={{ stopColor: 'var(--clock-shadow-color)' }} stopOpacity="0.24" />
          <stop offset="100%" style={{ stopColor: 'var(--clock-shadow-color)' }} stopOpacity="0.52" />
        </radialGradient>
        <radialGradient id={`capMetal-${uid}`} cx="35%" cy="32%" r="70%">
          <stop offset="0%" style={{ stopColor: 'var(--clock-bezel-hi)' }} />
          <stop offset="60%" style={{ stopColor: 'var(--clock-cap-outer)' }} />
          <stop offset="100%" style={{ stopColor: 'var(--clock-cap-inner)' }} />
        </radialGradient>
        <linearGradient id={`crystalGlare-${uid}`} x1="15%" y1="5%" x2="72%" y2="68%">
          <stop offset="0%" stopColor="#FFFFFF" style={{ stopOpacity: 'var(--clock-glass-opacity)' }} />
          <stop offset="44%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id={`hBlur-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.1" />
        </filter>
        <filter id={`mBlur-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
        <clipPath id={`dialClip-${uid}`}>
          <circle cx={C} cy={C} r="186" />
        </clipPath>
      </defs>

      <circle cx={C} cy={C} r="215" fill={`url(#bezelOuter-${uid})`} />
      <circle cx={C} cy={C} r="204" fill={`url(#bezelInner-${uid})`} />
      <circle cx={C} cy={C} r="194" fill={`url(#rehautWall-${uid})`} />
      <circle cx={C} cy={C} r="186" fill={`url(#dialSurface-${uid})`} />
      <circle cx={C} cy={C} r="106" fill={`url(#innerDialSurface-${uid})`} />
      <circle cx={C} cy={C} r="106" fill="none" stroke="var(--clock-inner-ring)" strokeWidth="1.2" />
      <circle cx={C} cy={C} r="104.5" fill="none" stroke="var(--clock-inner-hi)" strokeWidth="0.7" />
      <circle cx={C} cy={C} r="180.5" fill="none" stroke="var(--clock-track)" strokeWidth="0.75" />
      <circle cx={C} cy={C} r="167.5" fill="none" stroke="var(--clock-track)" strokeWidth="0.75" />
      <circle cx={C} cy={C} r="186" fill={`url(#dialEdgeShadow-${uid})`} pointerEvents="none" />

      <g>
        {TICKS.map((index) => {
          const isHour = index % 5 === 0;
          const isQuarter = index % 15 === 0;
          if (isHour) {
            const halfW = isQuarter ? 2.6 : 1.9;
            const topY = C - 180;
            const bottomY = isQuarter ? C - 157 : C - 161;
            return (
              <g key={index} transform={`rotate(${index * 6} ${C} ${C})`}>
                <rect x={C - halfW + 0.6} y={topY + 0.9} width={halfW * 2} height={bottomY - topY} rx="0.9" fill="var(--clock-shadow-color)" opacity="0.35" />
                <rect x={C - halfW} y={topY} width={halfW * 2} height={bottomY - topY} rx="0.9" fill="var(--clock-marker-lo)" />
                <rect x={C - halfW} y={topY} width={halfW} height={bottomY - topY} rx="0.5" fill="var(--clock-marker-hi)" />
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
              transform={`rotate(${index * 6} ${C} ${C})`}
              stroke="var(--clock-tick-min)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          );
        })}
      </g>

      <g fill="var(--clock-numeral)" className="font-sans" style={{ fontSize: '23px', fontWeight: 500, letterSpacing: '-0.02em' }}>
        {ARABIC.map(({ value, x, y }) => (
          <text key={value} x={x} y={y} textAnchor="middle" dominantBaseline="central">
            {value}
          </text>
        ))}
      </g>

      <g transform="translate(2.5, 4)" opacity="0.55" filter={`url(#hBlur-${uid})`}>
        <g transform={hrRot}><path d={hourSilhouette} fill="var(--clock-shadow-color)" /></g>
      </g>
      <g transform="translate(3.5, 5.5)" opacity="0.5" filter={`url(#mBlur-${uid})`}>
        <g transform={minRot}><path d={minuteSilhouette} fill="var(--clock-shadow-color)" /></g>
      </g>
      {showSeconds && (
        <g transform="translate(4.5, 7)" opacity="0.46" filter={`url(#hBlur-${uid})`}>
          <g transform={secRot}>
            <line x1={C} y1={C + 46} x2={C} y2={C - 168} stroke="var(--clock-shadow-color)" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx={C} cy={C + 34} r="5.5" fill="var(--clock-shadow-color)" />
          </g>
        </g>
      )}

      <g transform={hrRot}>
        <path d={hourLeftFacet} fill="var(--clock-hand-hi)" />
        <path d={hourRightFacet} fill="var(--clock-hand-lo)" />
        <line x1={C} y1={C - 26} x2={C} y2={C - 72} stroke="var(--clock-hand-lume)" strokeWidth="1.6" strokeLinecap="round" opacity="0.72" />
      </g>
      <g transform={minRot}>
        <path d={minuteLeftFacet} fill="var(--clock-hand-hi)" />
        <path d={minuteRightFacet} fill="var(--clock-hand-lo)" />
        <line x1={C} y1={C - 26} x2={C} y2={C - 116} stroke="var(--clock-hand-lume)" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
      </g>
      {showSeconds && (
        <g transform={secRot}>
          <line x1={C} y1={C + 46} x2={C} y2={C - 169} stroke="var(--clock-second)" strokeWidth="2" strokeLinecap="round" />
          <line x1={C - 0.35} y1={C + 44} x2={C - 0.35} y2={C - 166} stroke="var(--clock-second-hi)" strokeWidth="0.6" strokeLinecap="round" opacity="0.65" />
          <circle cx={C} cy={C + 34} r="5.6" fill="var(--clock-second)" />
          <circle cx={C} cy={C + 34} r="2.2" fill={`url(#innerDialSurface-${uid})`} />
          <circle cx={C} cy={C - 134} r="2.4" fill="var(--clock-second)" />
          <circle cx={C} cy={C - 134} r="1.0" fill="var(--clock-hand-lume)" opacity="0.85" />
        </g>
      )}

      <circle cx={C + 0.8} cy={C + 1.4} r="11.5" fill="var(--clock-shadow-color)" opacity="0.45" />
      <circle cx={C} cy={C} r="11" fill={`url(#capMetal-${uid})`} />
      <circle cx={C} cy={C} r="6.2" fill={showSeconds ? 'var(--clock-second)' : 'var(--clock-hand-lo)'} />
      <circle cx={C} cy={C} r="2.8" fill={`url(#capMetal-${uid})`} />
      <circle cx={C - 0.9} cy={C - 0.9} r="0.9" fill="#FFFFFF" opacity="0.8" />

      <g clipPath={`url(#dialClip-${uid})`} pointerEvents="none">
        <ellipse cx={C - 48} cy={C - 72} rx="185" ry="120" transform={`rotate(-24 ${C - 48} ${C - 72})`} fill={`url(#crystalGlare-${uid})`} />
      </g>
    </svg>
  );
}
