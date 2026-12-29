import { LayoutGrid, RotateCcw, Volume2 } from 'lucide-react';
import type {
  ClockCustomization,
  ClockStyle,
  DotColor,
  GradientPreset,
  NeonPalette,
  ParticleDensity,
  ThemeMode,
  TimeFormat,
} from '../types';
import { playCompletionChime, primeAudioContext } from '../utils/time';
import { NEON_PALETTE_LIST } from './clocks/neonPalettes';
import {
  DEFAULT_CLOCK_STYLE,
  DOT_COLOR_MAP,
  GRADIENT_PRESETS,
  getClockMeta,
} from './clocks/registry';

interface SettingsPageProps {
  clockStyle: ClockStyle;
  onChangeClockStyle: (style: ClockStyle) => void;
  onOpenGallery: () => void;
  showSeconds: boolean;
  onChangeShowSeconds: (show: boolean) => void;
  customization: ClockCustomization;
  onUpdateCustomization: (patch: Partial<ClockCustomization>) => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  timeFormat: TimeFormat;
  onChangeTimeFormat: (format: TimeFormat) => void;
  soundEnabled: boolean;
  onChangeSoundEnabled: (enabled: boolean) => void;
  onResetPreferences: () => void;
}

const DOT_KEYS: DotColor[] = ['emerald', 'red', 'cyan', 'amber'];
const GRADIENT_KEYS: GradientPreset[] = ['aurora', 'sunset', 'ocean', 'obsidian'];
const DENSITY_OPTIONS: { id: ParticleDensity; label: string }[] = [
  { id: 'low', label: 'Light' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'Dense' },
];

export function SettingsPage({
  clockStyle,
  onChangeClockStyle,
  onOpenGallery,
  showSeconds,
  onChangeShowSeconds,
  customization,
  onUpdateCustomization,
  theme,
  onChangeTheme,
  timeFormat,
  onChangeTimeFormat,
  soundEnabled,
  onChangeSoundEnabled,
  onResetPreferences,
}: SettingsPageProps) {
  const activeMeta = getClockMeta(clockStyle);

  const handleTestChime = () => {
    primeAudioContext();
    playCompletionChime();
  };

  return (
    <section aria-label="Settings" className="w-full pb-8">
      <header className="mb-8 border-b border-[#E2E5EA] pb-6 dark:border-[#22262F]">
        <h1 className="text-[clamp(1.85rem,3vw,2.6rem)] font-semibold tracking-[-0.025em] text-[#111318] dark:text-[#F2F4F7]">
          Settings
        </h1>
        <p className="mt-1.5 text-[15px] text-[#5B616E] dark:text-[#959CA8]">
          Changes apply across Clock, Stopwatch, and Timer automatically.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* Active Clock Style Card */}
        <div className="rounded-2xl border border-[#E2E5EA] bg-white p-6 lg:col-span-6 dark:border-[#242933] dark:bg-[#14161B]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[12px] font-medium text-[#5B616E] dark:text-[#959CA8]">
              Active clock style · {activeMeta.category}
            </p>
            <p className="mt-1 text-[18px] font-semibold tracking-[-0.015em] text-[#111318] dark:text-[#F2F4F7]">
              {activeMeta.name}
            </p>
            <p className="mt-0.5 text-[13px] text-[#5B616E] dark:text-[#959CA8]">
              {activeMeta.description}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {clockStyle !== DEFAULT_CLOCK_STYLE && (
              <button
                type="button"
                onClick={() => onChangeClockStyle(DEFAULT_CLOCK_STYLE)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#E2E5EA] bg-white px-3 text-[13px] font-medium whitespace-nowrap text-[#111318] hover:bg-[#F2F4F7] dark:border-[#2A303B] dark:bg-[#181B22] dark:text-[#F2F4F7] dark:hover:bg-[#232732]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Default</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenGallery}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111318] px-4 text-[13px] font-medium whitespace-nowrap text-white hover:bg-[#262A34] dark:bg-[#F2F4F7] dark:text-[#0B0D11] dark:hover:bg-[#DCE0E8]"
            >
              <LayoutGrid className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              <span>Browse 20 styles</span>
            </button>
          </div>
        </div>

        {/* Style-Specific Options */}
        {clockStyle === 'acrylic' && (
          <div className="mt-4 flex items-center justify-between gap-4 border-t border-[#EBEDF1] pt-4 dark:border-[#22262F]">
            <div>
              <label htmlFor="acrylic-brightness" className="text-[14px] font-medium text-[#111318] dark:text-[#F2F4F7]">
                LED brightness
              </label>
              <p className="text-[12px] text-[#5B616E] dark:text-[#959CA8]">Adjust acrylic digit glow</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <input
                id="acrylic-brightness"
                type="range"
                min={50}
                max={120}
                step={5}
                value={customization.acrylicBrightness}
                onChange={(e) => onUpdateCustomization({ acrylicBrightness: Number(e.target.value) })}
                className="clean-range w-28 sm:w-32"
              />
              <span className="tabular-time w-10 text-right text-[13px] font-medium text-[#111318] dark:text-[#F2F4F7]">
                {customization.acrylicBrightness}%
              </span>
            </div>
          </div>
        )}

        {clockStyle === 'neon' && (
          <div className="mt-4 space-y-4 border-t border-[#EBEDF1] pt-4 dark:border-[#22262F]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[14px] font-medium text-[#111318] dark:text-[#F2F4F7]">Neon color</p>
              <div className="flex flex-wrap items-center gap-2">
                {NEON_PALETTE_LIST.map((palette) => {
                  const active = customization.neonPalette === palette.id;
                  return (
                    <button
                      key={palette.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdateCustomization({ neonPalette: palette.id as NeonPalette })}
                      className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'border-[#111318] bg-[#F6F7F9] text-[#111318] dark:border-[#F2F4F7] dark:bg-[#1E222B] dark:text-[#F2F4F7]'
                          : 'border-[#E2E5EA] text-[#5B616E] hover:text-[#111318] dark:border-[#262B35] dark:text-[#959CA8] dark:hover:text-[#F2F4F7]'
                      }`}
                    >
                      <span aria-hidden="true" className="h-3 w-3 rounded-full" style={{ background: palette.borderGradient }} />
                      <span>{palette.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="neon-brightness" className="text-[14px] font-medium text-[#111318] dark:text-[#F2F4F7]">
                Neon brightness
              </label>
              <div className="flex shrink-0 items-center gap-3">
                <input
                  id="neon-brightness"
                  type="range"
                  min={50}
                  max={120}
                  step={5}
                  value={customization.neonBrightness}
                  onChange={(e) => onUpdateCustomization({ neonBrightness: Number(e.target.value) })}
                  className="clean-range w-28 sm:w-32"
                />
                <span className="tabular-time w-10 text-right text-[13px] font-medium text-[#111318] dark:text-[#F2F4F7]">
                  {customization.neonBrightness}%
                </span>
              </div>
            </div>
          </div>
        )}

        {clockStyle === 'dotmatrix' && (
          <div className="mt-4 space-y-4 border-t border-[#EBEDF1] pt-4 dark:border-[#22262F]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[14px] font-medium text-[#111318] dark:text-[#F2F4F7]">Dot color</p>
              <div className="flex flex-wrap items-center gap-2">
                {DOT_KEYS.map((key) => {
                  const cfg = DOT_COLOR_MAP[key];
                  const active = customization.dotColor === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdateCustomization({ dotColor: key })}
                      className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium whitespace-nowrap ${
                        active
                          ? 'border-[#111318] bg-[#F6F7F9] text-[#111318] dark:border-[#F2F4F7] dark:bg-[#1E222B] dark:text-[#F2F4F7]'
                          : 'border-[#E2E5EA] text-[#5B616E] dark:border-[#262B35] dark:text-[#959CA8]'
                      }`}
                    >
                      <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cfg.color }} />
                      <span>{cfg.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center justify-between gap-4">
              <label htmlFor="dot-brightness" className="text-[14px] font-medium text-[#111318] dark:text-[#F2F4F7]">
                Dot brightness
              </label>
              <div className="flex shrink-0 items-center gap-3">
                <input
                  id="dot-brightness"
                  type="range"
                  min={50}
                  max={100}
                  step={5}
                  value={customization.dotBrightness}
                  onChange={(e) => onUpdateCustomization({ dotBrightness: Number(e.target.value) })}
                  className="clean-range w-28 sm:w-32"
                />
                <span className="tabular-time w-10 text-right text-[13px] font-medium text-[#111318] dark:text-[#F2F4F7]">
                  {customization.dotBrightness}%
                </span>
              </div>
            </div>
          </div>
        )}

        {clockStyle === 'particle' && (
          <div className="mt-4 space-y-4 border-t border-[#EBEDF1] pt-4 dark:border-[#22262F]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[14px] font-medium text-[#111318] dark:text-[#F2F4F7]">Particle color</p>
              <div className="flex flex-wrap items-center gap-2">
                {NEON_PALETTE_LIST.map((palette) => {
                  const active = customization.particleColor === palette.id;
                  return (
                    <button
                      key={palette.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdateCustomization({ particleColor: palette.id as NeonPalette })}
                      className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium whitespace-nowrap ${
                        active
                          ? 'border-[#111318] bg-[#F6F7F9] text-[#111318] dark:border-[#F2F4F7] dark:bg-[#1E222B] dark:text-[#F2F4F7]'
                          : 'border-[#E2E5EA] text-[#5B616E] dark:border-[#262B35] dark:text-[#959CA8]'
                      }`}
                    >
                      <span aria-hidden="true" className="h-3 w-3 rounded-full" style={{ background: palette.borderGradient }} />
                      <span>{palette.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[14px] font-medium text-[#111318] dark:text-[#F2F4F7]">Particle density</p>
              <div className="inline-flex items-center rounded-lg border border-[#E2E5EA] bg-[#ECEEF2] p-0.5 dark:border-[#242933] dark:bg-[#181B22]">
                {DENSITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={customization.particleDensity === opt.id}
                    onClick={() => onUpdateCustomization({ particleDensity: opt.id })}
                    className={`min-h-[32px] rounded-md px-3 text-[12.5px] font-medium whitespace-nowrap ${
                      customization.particleDensity === opt.id
                        ? 'bg-white text-[#111318] shadow-sm dark:bg-[#252A36] dark:text-[#F2F4F7] dark:shadow-none'
                        : 'text-[#5B616E] dark:text-[#959CA8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {clockStyle === 'gradient' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EBEDF1] pt-4 dark:border-[#22262F]">
            <p className="text-[14px] font-medium text-[#111318] dark:text-[#F2F4F7]">Gradient blend</p>
            <div className="flex flex-wrap items-center gap-2">
              {GRADIENT_KEYS.map((key) => {
                const preset = GRADIENT_PRESETS[key];
                const active = customization.gradientPreset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onUpdateCustomization({ gradientPreset: key })}
                    className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium whitespace-nowrap ${
                      active
                        ? 'border-[#111318] bg-[#F6F7F9] text-[#111318] dark:border-[#F2F4F7] dark:bg-[#1E222B] dark:text-[#F2F4F7]'
                        : 'border-[#E2E5EA] text-[#5B616E] dark:border-[#262B35] dark:text-[#959CA8]'
                    }`}
                  >
                    <span aria-hidden="true" className="h-3 w-3 rounded-full" style={{ background: preset.background }} />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Shared Preferences */}
      <div className="lg:col-span-6">
        <div className="divide-y divide-[#E2E5EA] border-t border-b border-[#E2E5EA] dark:divide-[#22262F] dark:border-[#22262F]">
        <div className="flex items-center justify-between gap-4 py-4">
          <div>
            <p className="text-[15px] font-medium text-[#111318] dark:text-[#F2F4F7]">Theme</p>
            <p className="mt-0.5 text-[13px] text-[#5B616E] dark:text-[#959CA8]">Light or dark interface mode</p>
          </div>
          <div role="group" aria-label="Theme mode" className="inline-flex shrink-0 items-center rounded-lg border border-[#E2E5EA] bg-[#ECEEF2] p-0.5 dark:border-[#242933] dark:bg-[#14161B]">
            <button type="button" aria-pressed={theme === 'light'} onClick={() => onChangeTheme('light')} className={`min-h-[34px] rounded-md px-3 text-[13px] font-medium whitespace-nowrap ${theme === 'light' ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.08)] dark:bg-[#232732] dark:text-[#F2F4F7] dark:shadow-none' : 'text-[#5B616E] dark:text-[#959CA8]'}`}>Light</button>
            <button type="button" aria-pressed={theme === 'dark'} onClick={() => onChangeTheme('dark')} className={`min-h-[34px] rounded-md px-3 text-[13px] font-medium whitespace-nowrap ${theme === 'dark' ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.08)] dark:bg-[#232732] dark:text-[#F2F4F7] dark:shadow-none' : 'text-[#5B616E] dark:text-[#959CA8]'}`}>Dark</button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 py-4">
          <div>
            <p className="text-[15px] font-medium text-[#111318] dark:text-[#F2F4F7]">Time format</p>
            <p className="mt-0.5 text-[13px] text-[#5B616E] dark:text-[#959CA8]">12-hour or 24-hour clock readout</p>
          </div>
          <div role="group" aria-label="Time format" className="inline-flex shrink-0 items-center rounded-lg border border-[#E2E5EA] bg-[#ECEEF2] p-0.5 dark:border-[#242933] dark:bg-[#14161B]">
            <button type="button" aria-pressed={timeFormat === '12h'} onClick={() => onChangeTimeFormat('12h')} className={`min-h-[34px] rounded-md px-3 text-[13px] font-medium whitespace-nowrap ${timeFormat === '12h' ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.08)] dark:bg-[#232732] dark:text-[#F2F4F7] dark:shadow-none' : 'text-[#5B616E] dark:text-[#959CA8]'}`}>12-hour</button>
            <button type="button" aria-pressed={timeFormat === '24h'} onClick={() => onChangeTimeFormat('24h')} className={`min-h-[34px] rounded-md px-3 text-[13px] font-medium whitespace-nowrap ${timeFormat === '24h' ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.08)] dark:bg-[#232732] dark:text-[#F2F4F7] dark:shadow-none' : 'text-[#5B616E] dark:text-[#959CA8]'}`}>24-hour</button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 py-4">
          <div>
            <p className="text-[15px] font-medium text-[#111318] dark:text-[#F2F4F7]">Seconds display</p>
            <p className="mt-0.5 text-[13px] text-[#5B616E] dark:text-[#959CA8]">Show seconds and analog second hand</p>
          </div>
          <div role="group" aria-label="Seconds display" className="inline-flex shrink-0 items-center rounded-lg border border-[#E2E5EA] bg-[#ECEEF2] p-0.5 dark:border-[#242933] dark:bg-[#14161B]">
            <button type="button" aria-pressed={showSeconds} onClick={() => onChangeShowSeconds(true)} className={`min-h-[34px] rounded-md px-3 text-[13px] font-medium whitespace-nowrap ${showSeconds ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.08)] dark:bg-[#232732] dark:text-[#F2F4F7] dark:shadow-none' : 'text-[#5B616E] dark:text-[#959CA8]'}`}>On</button>
            <button type="button" aria-pressed={!showSeconds} onClick={() => onChangeShowSeconds(false)} className={`min-h-[34px] rounded-md px-3 text-[13px] font-medium whitespace-nowrap ${!showSeconds ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.08)] dark:bg-[#232732] dark:text-[#F2F4F7] dark:shadow-none' : 'text-[#5B616E] dark:text-[#959CA8]'}`}>Off</button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 py-4">
          <div>
            <p className="text-[15px] font-medium text-[#111318] dark:text-[#F2F4F7]">Timer chime</p>
            <p className="mt-0.5 text-[13px] text-[#5B616E] dark:text-[#959CA8]">Play sound when countdown ends</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleTestChime}
              aria-label="Test timer chime"
              title="Test chime"
              className="flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-[#E2E5EA] bg-white text-[#5B616E] hover:bg-[#EEF0F3] hover:text-[#111318] dark:border-[#262B35] dark:bg-[#14161B] dark:text-[#959CA8] dark:hover:bg-[#1D2129] dark:hover:text-[#F2F4F7]"
            >
              <Volume2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <div role="group" aria-label="Timer chime sound" className="inline-flex items-center rounded-lg border border-[#E2E5EA] bg-[#ECEEF2] p-0.5 dark:border-[#242933] dark:bg-[#14161B]">
              <button type="button" aria-pressed={soundEnabled} onClick={() => { primeAudioContext(); onChangeSoundEnabled(true); }} className={`min-h-[34px] rounded-md px-3 text-[13px] font-medium whitespace-nowrap ${soundEnabled ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.08)] dark:bg-[#232732] dark:text-[#F2F4F7] dark:shadow-none' : 'text-[#5B616E] dark:text-[#959CA8]'}`}>On</button>
              <button type="button" aria-pressed={!soundEnabled} onClick={() => onChangeSoundEnabled(false)} className={`min-h-[34px] rounded-md px-3 text-[13px] font-medium whitespace-nowrap ${!soundEnabled ? 'bg-white text-[#111318] shadow-[0_1px_2px_rgba(17,19,24,0.08)] dark:bg-[#232732] dark:text-[#F2F4F7] dark:shadow-none' : 'text-[#5B616E] dark:text-[#959CA8]'}`}>Off</button>
            </div>
          </div>
        </div>
      </div>

        <div className="mt-6 flex items-center justify-between">
          <p className="text-[12px] text-[#7A818F] dark:text-[#6F7685]">
            Menu hides after 10 seconds of inactivity.
          </p>
          <button
            type="button"
            onClick={onResetPreferences}
            className="text-[13px] font-medium text-[#5B616E] underline-offset-4 hover:text-[#111318] hover:underline dark:text-[#959CA8] dark:hover:text-[#F2F4F7]"
          >
            Reset defaults
          </button>
        </div>
      </div>
      </div>
    </section>
  );
}
