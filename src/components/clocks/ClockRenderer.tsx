import type { ClockCustomization, ClockStyle, TimeFormat } from '../../types';
import { formatClockParts } from '../../utils/time';
import { AcrylicClock } from './AcrylicClock';
import { AnalogClockVariant } from './AnalogClockVariants';
import { GradientClock, TypographyClock } from './ArtisticClocks';
import {
  CircularProgressClock,
  LiquidClock,
  MorphingClock,
  ParticleClock,
} from './CreativeClocks';
import { FlipClock } from './FlipClock';
import {
  DotMatrixClock,
  HolographicClock,
  HudClock,
  NixieClock,
} from './FuturisticClocks';
import { NeonClock } from './NeonClock';

interface ClockRendererProps {
  style: ClockStyle;
  now: Date;
  timeFormat: TimeFormat;
  showSeconds: boolean;
  customization: ClockCustomization;
  timerActive?: boolean;
  tzLabel?: string;
}

const ANALOG_STYLES = new Set<ClockStyle>([
  'classic',
  'skeleton',
  'wooden',
  'roman',
  'bauhaus',
  'railway',
  'glass',
]);

export function ClockRenderer({
  style,
  now,
  timeFormat,
  showSeconds,
  customization,
  timerActive = false,
  tzLabel = '',
}: ClockRendererProps) {
  const { time, period } = formatClockParts(now, timeFormat);
  const displayTime = showSeconds ? time : time.slice(0, 5);

  if (ANALOG_STYLES.has(style)) {
    const sec = now.getSeconds() + now.getMilliseconds() / 1000;
    const min = now.getMinutes() + sec / 60;
    const hr = (now.getHours() % 12) + min / 60;

    return (
      <div className="clock-dial-stage relative aspect-square shrink-0">
        <AnalogClockVariant
          style={
            style as
              | 'classic'
              | 'skeleton'
              | 'wooden'
              | 'roman'
              | 'bauhaus'
              | 'railway'
              | 'glass'
          }
          hourAngle={hr * 30}
          minuteAngle={min * 6}
          secondAngle={sec * 6}
          showSeconds={showSeconds}
          ariaLabel={`${style} analog clock showing ${displayTime}${period ? ` ${period}` : ''}`}
        />
      </div>
    );
  }

  switch (style) {
    case 'acrylic':
      return (
        <AcrylicClock
          now={now}
          timeFormat={timeFormat}
          showSeconds={showSeconds}
          brightness={customization.acrylicBrightness}
          timerActive={timerActive}
          tzLabel={tzLabel}
        />
      );
    case 'flip':
      return (
        <FlipClock
          now={now}
          timeFormat={timeFormat}
          showSeconds={showSeconds}
          tzLabel={tzLabel}
        />
      );
    case 'neon':
      return (
        <NeonClock
          now={now}
          timeFormat={timeFormat}
          showSeconds={showSeconds}
          palette={customization.neonPalette}
          brightness={customization.neonBrightness}
          tzLabel={tzLabel}
        />
      );
    case 'holographic':
      return (
        <HolographicClock
          now={now}
          timeFormat={timeFormat}
          showSeconds={showSeconds}
          tzLabel={tzLabel}
        />
      );
    case 'hud':
      return (
        <HudClock
          now={now}
          timeFormat={timeFormat}
          showSeconds={showSeconds}
          tzLabel={tzLabel}
        />
      );
    case 'dotmatrix':
      return (
        <DotMatrixClock
          now={now}
          timeFormat={timeFormat}
          showSeconds={showSeconds}
          dotColor={customization.dotColor}
          brightness={customization.dotBrightness}
          tzLabel={tzLabel}
        />
      );
    case 'nixie':
      return (
        <NixieClock
          now={now}
          timeFormat={timeFormat}
          showSeconds={showSeconds}
          tzLabel={tzLabel}
        />
      );
    case 'liquid':
      return (
        <LiquidClock
          now={now}
          timeFormat={timeFormat}
          showSeconds={showSeconds}
          tzLabel={tzLabel}
        />
      );
    case 'particle':
      return (
        <ParticleClock
          now={now}
          timeFormat={timeFormat}
          showSeconds={showSeconds}
          palette={customization.particleColor}
          density={customization.particleDensity}
          tzLabel={tzLabel}
        />
      );
    case 'morphing':
      return (
        <MorphingClock
          now={now}
          timeFormat={timeFormat}
          showSeconds={showSeconds}
          tzLabel={tzLabel}
        />
      );
    case 'progress':
      return (
        <CircularProgressClock
          now={now}
          timeFormat={timeFormat}
          showSeconds={showSeconds}
          tzLabel={tzLabel}
        />
      );
    case 'typography':
      return (
        <TypographyClock
          now={now}
          timeFormat={timeFormat}
          showSeconds={showSeconds}
          tzLabel={tzLabel}
        />
      );
    case 'gradient':
      return (
        <GradientClock
          now={now}
          timeFormat={timeFormat}
          showSeconds={showSeconds}
          gradientPreset={customization.gradientPreset}
          tzLabel={tzLabel}
        />
      );
    default:
      return null;
  }
}

export function isAnalogClockStyle(style: ClockStyle): boolean {
  return ANALOG_STYLES.has(style);
}
