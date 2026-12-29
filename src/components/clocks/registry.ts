import type { ClockCategory, ClockStyle, DotColor, GradientPreset } from '../../types';

export interface ClockMeta {
  id: ClockStyle;
  name: string;
  category: ClockCategory;
  description: string;
  keywords: string;
}

export const DEFAULT_CLOCK_STYLE: ClockStyle = 'classic';

export const CLOCK_CATEGORIES: ClockCategory[] = [
  'Classic',
  'Premium',
  'Futuristic',
  'Creative',
  'Minimal',
];

export const CLOCK_STYLES: ClockMeta[] = [
  // A. Classic / Original Designs
  {
    id: 'acrylic',
    name: 'Acrylic LED',
    category: 'Classic',
    description: 'Transparent 3D glass enclosure with bright white LED digits and metal stand.',
    keywords: 'acrylic modern 3d led transparent glass desk alarm digital',
  },
  {
    id: 'flip',
    name: 'Retro Flip',
    category: 'Classic',
    description: 'Mechanical split-flap station clock with vertical flipping charcoal cards.',
    keywords: 'retro vintage mechanical split flap card station flip digital',
  },
  {
    id: 'neon',
    name: 'Neon Digital',
    category: 'Classic',
    description: 'Glowing neon typography framed by animated gradient lighting.',
    keywords: 'neon cyberpunk glow led electric digital purple cyan blue',
  },
  {
    id: 'classic',
    name: 'Classic Dial',
    category: 'Classic',
    description: 'Precision analog dial with metallic bezel, 60 ticks, and faceted hands.',
    keywords: 'classic realistic analog dial bezel watch traditional',
  },

  // B. Premium & Realistic Designs
  {
    id: 'skeleton',
    name: 'Skeleton Mechanical',
    category: 'Premium',
    description: 'Openworked watch face revealing rotating brass gears and escapement wheel.',
    keywords: 'skeleton mechanical gear watchmaking brass steel automatic analog',
  },
  {
    id: 'wooden',
    name: 'Wooden Minimal',
    category: 'Premium',
    description: 'Natural walnut grain dial with slim metallic hands and warm depth.',
    keywords: 'wood wooden walnut natural minimal warm analog',
  },
  {
    id: 'roman',
    name: 'Roman Numeral',
    category: 'Premium',
    description: 'Luxury wristwatch-inspired dial with serif I–XII numerals and gold trim.',
    keywords: 'roman numeral luxury gold ivory ebony wristwatch analog',
  },
  {
    id: 'bauhaus',
    name: 'Bauhaus',
    category: 'Premium',
    description: 'Modernist geometric dial accented with bold primary shapes and hands.',
    keywords: 'bauhaus geometric primary modern art colorful analog',
  },

  // C. Futuristic & Technology-Inspired Designs
  {
    id: 'holographic',
    name: 'Holographic',
    category: 'Futuristic',
    description: 'Floating translucent layered blue glass display with subtle scanlines.',
    keywords: 'hologram holographic sci-fi floating blue glass digital',
  },
  {
    id: 'hud',
    name: 'HUD Interface',
    category: 'Futuristic',
    description: 'Counter-rotating concentric technical rings framing centered digital time.',
    keywords: 'hud radar futuristic cockpit rings technical digital',
  },
  {
    id: 'dotmatrix',
    name: 'Dot Matrix',
    category: 'Futuristic',
    description: 'Illuminated LED dot grid forming crisp retro-modern digits.',
    keywords: 'dot matrix led pixel grid arcade digital',
  },
  {
    id: 'nixie',
    name: 'Nixie Tube',
    category: 'Futuristic',
    description: 'Individual glass vacuum tubes glowing with warm amber filaments.',
    keywords: 'nixie tube vintage electronics amber orange vacuum filament',
  },

  // D. Creative & Animated Designs
  {
    id: 'liquid',
    name: 'Liquid',
    category: 'Creative',
    description: 'Reflective metallic fluid contour with smooth animated depth.',
    keywords: 'liquid mercury chrome fluid blob metallic animation',
  },
  {
    id: 'particle',
    name: 'Particle',
    category: 'Creative',
    description: 'Live canvas digits assembled from shimmering animated particles.',
    keywords: 'particle dots canvas animated scatter swarm',
  },
  {
    id: 'morphing',
    name: 'Morphing',
    category: 'Creative',
    description: 'Fluid typographic drum transitions that glide cleanly between values.',
    keywords: 'morphing smooth typography fluid transition minimal',
  },
  {
    id: 'progress',
    name: 'Circular Progress',
    category: 'Creative',
    description: 'Concentric rings mapping hours, minutes, and seconds in real time.',
    keywords: 'circular progress ring activity radial digital',
  },

  // E. Minimalist & Artistic Designs
  {
    id: 'railway',
    name: 'Railway Station',
    category: 'Minimal',
    description: 'High-contrast white station dial with bold markers and red baton hand.',
    keywords: 'railway station sbb swiss mondaine bold contrast analog',
  },
  {
    id: 'typography',
    name: 'Typography',
    category: 'Minimal',
    description: 'Oversized editorial numerals arranged cleanly with minimal framing.',
    keywords: 'typography poster editorial minimal bold text digital',
  },
  {
    id: 'glass',
    name: 'Glass',
    category: 'Minimal',
    description: 'Frosted transparent sapphire face with floating markers and delicate hands.',
    keywords: 'glass transparent frosted sapphire minimal analog',
  },
  {
    id: 'gradient',
    name: 'Gradient',
    category: 'Minimal',
    description: 'Luminous circular gradient dial with customizable multi-color blends.',
    keywords: 'gradient color aurora sunset ocean circular digital',
  },
];

export const DOT_COLOR_MAP: Record<DotColor, { label: string; color: string; glow: string }> = {
  emerald: { label: 'Green', color: '#3DFF8F', glow: 'rgba(61,255,143,0.55)' },
  red: { label: 'Red', color: '#FF4B4B', glow: 'rgba(255,75,75,0.55)' },
  cyan: { label: 'Cyan', color: '#38F2FF', glow: 'rgba(56,242,255,0.55)' },
  amber: { label: 'Amber', color: '#FFB83D', glow: 'rgba(255,184,61,0.55)' },
};

export const GRADIENT_PRESETS: Record<
  GradientPreset,
  { label: string; background: string; text: string; subtext: string }
> = {
  aurora: {
    label: 'Aurora',
    background: 'radial-gradient(circle at 28% 24%, #4F8CFF 0%, #6D5CFF 42%, #1D2545 100%)',
    text: '#FFFFFF',
    subtext: 'rgba(255,255,255,0.78)',
  },
  sunset: {
    label: 'Sunset',
    background: 'radial-gradient(circle at 30% 25%, #FFB347 0%, #FF5E62 46%, #4A1C40 100%)',
    text: '#FFFFFF',
    subtext: 'rgba(255,255,255,0.82)',
  },
  ocean: {
    label: 'Ocean',
    background: 'radial-gradient(circle at 25% 25%, #2CE6C5 0%, #0E87C9 48%, #0B2340 100%)',
    text: '#FFFFFF',
    subtext: 'rgba(255,255,255,0.8)',
  },
  obsidian: {
    label: 'Slate',
    background: 'radial-gradient(circle at 30% 22%, #64748B 0%, #27303F 48%, #0D1117 100%)',
    text: '#F8FAFC',
    subtext: 'rgba(248,250,252,0.72)',
  },
};

export function getClockMeta(style: ClockStyle): ClockMeta {
  return CLOCK_STYLES.find((s) => s.id === style) ?? CLOCK_STYLES[3];
}
