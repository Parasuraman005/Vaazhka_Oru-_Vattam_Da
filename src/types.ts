export type RouteId =
  | 'clock'
  | 'gallery'
  | 'stopwatch'
  | 'timer'
  | 'settings'
  | 'about';

export type TimeFormat = '12h' | '24h';

export type ThemeMode = 'light' | 'dark';

export type ClockCategory =
  | 'Classic'
  | 'Premium'
  | 'Futuristic'
  | 'Creative'
  | 'Minimal';

export type ClockStyle =
  | 'acrylic'
  | 'flip'
  | 'neon'
  | 'classic'
  | 'skeleton'
  | 'wooden'
  | 'roman'
  | 'bauhaus'
  | 'holographic'
  | 'hud'
  | 'dotmatrix'
  | 'nixie'
  | 'liquid'
  | 'particle'
  | 'morphing'
  | 'progress'
  | 'railway'
  | 'typography'
  | 'glass'
  | 'gradient';

export type NeonPalette = 'cyan' | 'violet' | 'mint' | 'amber';
export type DotColor = 'emerald' | 'red' | 'cyan' | 'amber';
export type ParticleDensity = 'low' | 'medium' | 'high';
export type GradientPreset = 'aurora' | 'sunset' | 'ocean' | 'obsidian';

export interface ClockCustomization {
  acrylicBrightness: number;
  neonPalette: NeonPalette;
  neonBrightness: number;
  dotColor: DotColor;
  dotBrightness: number;
  particleColor: NeonPalette;
  particleDensity: ParticleDensity;
  gradientPreset: GradientPreset;
}

export interface LapEntry {
  id: number;
  lapNumber: number;
  splitMs: number;
  totalMs: number;
}
