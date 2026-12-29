import type { NeonPalette } from '../../types';

export interface NeonPaletteConfig {
  id: NeonPalette;
  label: string;
  primary: string;
  secondary: string;
  accent: string;
  glowSoft: string;
  glowStrong: string;
  borderGradient: string;
}

export const NEON_PALETTES: Record<NeonPalette, NeonPaletteConfig> = {
  cyan: {
    id: 'cyan',
    label: 'Cyan',
    primary: '#38F2FF',
    secondary: '#4F7BFF',
    accent: '#A855F7',
    glowSoft: 'rgba(56, 242, 255, 0.28)',
    glowStrong: 'rgba(56, 242, 255, 0.55)',
    borderGradient: 'linear-gradient(135deg, #38F2FF, #4F7BFF, #A855F7, #38F2FF)',
  },
  violet: {
    id: 'violet',
    label: 'Violet',
    primary: '#D97BFF',
    secondary: '#7C5CFF',
    accent: '#38BDF8',
    glowSoft: 'rgba(217, 123, 255, 0.3)',
    glowStrong: 'rgba(217, 123, 255, 0.55)',
    borderGradient: 'linear-gradient(135deg, #D97BFF, #7C5CFF, #38BDF8, #D97BFF)',
  },
  mint: {
    id: 'mint',
    label: 'Mint',
    primary: '#3DFFBE',
    secondary: '#0EA5E9',
    accent: '#38F2FF',
    glowSoft: 'rgba(61, 255, 190, 0.26)',
    glowStrong: 'rgba(61, 255, 190, 0.52)',
    borderGradient: 'linear-gradient(135deg, #3DFFBE, #0EA5E9, #38F2FF, #3DFFBE)',
  },
  amber: {
    id: 'amber',
    label: 'Amber',
    primary: '#FFC247',
    secondary: '#FF6B4A',
    accent: '#FF4791',
    glowSoft: 'rgba(255, 194, 71, 0.28)',
    glowStrong: 'rgba(255, 194, 71, 0.54)',
    borderGradient: 'linear-gradient(135deg, #FFC247, #FF6B4A, #FF4791, #FFC247)',
  },
};

export const NEON_PALETTE_LIST: NeonPaletteConfig[] = [
  NEON_PALETTES.cyan,
  NEON_PALETTES.violet,
  NEON_PALETTES.mint,
  NEON_PALETTES.amber,
];
