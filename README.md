# Vaazhka Oru Vattam Da

A minimalist, full-screen clock, stopwatch, and timer web application featuring **20 live clock styles**, a realistic metallic analog clock, a background-accurate stopwatch with lap splits, and a customizable countdown timer. Built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS v4**—with zero accounts, zero tracking, and complete local privacy.

---

## Key Features

- **Real-Time Clock (`#clock`)**
  - Synchronized directly to your device's local time with continuous sweeping analog hands (`requestAnimationFrame`) and exact mathematical angles.
  - Displays digital time, AM/PM indicator, weekday, date, and local timezone label with instant **12-hour / 24-hour** toggle.
- **20 Live Clock Styles & Gallery (`#gallery`)**
  - Browse, search, filter by category, preview full size, and apply any style across the app instantly.
  - **Classic:** Acrylic LED, Retro Flip, Neon Digital, Classic Dial.
  - **Premium:** Skeleton Mechanical, Wooden Minimal, Roman Numeral, Bauhaus.
  - **Futuristic:** Holographic, HUD Interface, Dot Matrix, Nixie Tube.
  - **Creative:** Liquid, Particle (live HTML5 canvas), Morphing, Circular Progress.
  - **Minimal:** Railway Station, Typography, Glass, Gradient.
- **Full-Screen Stopwatch (`#stopwatch`)**
  - Drift-free timing powered by `performance.now()` that continues running when navigating between pages.
  - Unlimited lap records with split and total times, automatic **Fastest** / **Slowest** lap labels, and keyboard shortcuts.
  - Adopts **Acrylic LED**, **Retro Flip**, and **Neon Digital** styles directly (with a precision chronograph dial fallback for other styles).
- **Full-Screen Countdown Timer (`#timer`)**
  - Background-accurate countdown powered by target timestamps (`Date.now()`) with editable Hours/Minutes/Seconds steppers and quick presets (`1 min`–`1 hr`).
  - Synthesized Web Audio API harmonic completion chime with mute toggle and audio test button in Settings.
  - Displays live remaining countdown directly in the browser tab title while active.
- **Per-Style Customization & Preferences (`#settings`)**
  - Contextual controls for **Acrylic LED brightness**, **Neon color & brightness**, **Dot Matrix color & brightness**, **Particle color & density**, and **Gradient presets**.
  - Shared controls for Light/Dark theme, 12h/24h format, Seconds display, Timer chime, and one-click Reset defaults.
  - All preferences persist automatically in `localStorage`.
- **Distraction-Free Navigation**
  - Compact top-left floating hamburger menu with **no persistent header bar**.
  - Automatically hides after **10 seconds** of cursor inactivity and reappears on any pointer, touch, or keyboard movement.
  - Includes Light/Dark theme switching directly inside the menu and a running indicator dot when Stopwatch or Timer runs in the background.
- **Adaptive Full-Screen Design**
  - Dynamically maximizes screen space across desktop monitors, tablets, and mobile phones in both portrait and landscape orientations—including side-by-side layouts on desktop and short landscape screens, a balanced two-column Settings layout, an edge-to-edge 5-column gallery on 2XL screens, and a full-width **About us** page (`#about`).

---

## Tech Stack

- **Framework:** React 19 + TypeScript 7
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`, `@custom-variant dark`)
- **Icons:** `lucide-react`
- **Fonts:** `DM Sans` & `IBM Plex Mono` (Google Fonts)
- **Audio:** Native Web Audio API
- **Storage:** Browser `localStorage`

---

## Getting Started

### Prerequisites
- Node.js `18+` (or Bun)

### Installation & Development

```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm run dev
```

### Verification & Production Build

```bash
# Type-check with TypeScript
npm run lint

# Build production bundle into dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Space` | Start or pause the stopwatch |
| `L` | Record a lap split while the stopwatch is running |
| `R` | Reset the stopwatch when elapsed time is greater than zero |
| `Esc` | Close the navigation menu or live clock preview modal |

---

## Local Persistence Schema

Preferences are saved exclusively in your browser's `localStorage`:

| Key | Description | Default |
| --- | --- | --- |
| `clock-app-theme` | Interface theme (`light` / `dark`) | System preference |
| `clock-app-time-format` | Time format (`12h` / `24h`) | `12h` |
| `clock-app-style` | Active clock style ID | `classic` |
| `clock-app-show-seconds` | Show seconds & analog second hand | `true` |
| `clock-app-timer-sound` | Timer completion chime enabled | `true` |
| `clock-app-customization` | JSON object of style colors, brightness & density | Preset defaults |

---

## Documentation

- [`technical-requirements-document.md`](./technical-requirements-document.md) — System architecture, timing accuracy, persistence schema, responsive scaling rules, accessibility standards, and build checks.
- [`ui-ux-design-guidelines.md`](./ui-ux-design-guidelines.md) — Color system, typography scale, full-screen desktop/tablet/mobile layout rules, motion principles, and component standards.

---

# Final Output Structure

```text
.
├── .env.example                          # Environment variable template (no secrets)
├── .gitignore                            # Git ignore rules
├── README.md                             # Project overview, setup, docs & structure
├── technical-requirements-document.md    # Technical architecture & requirements
├── ui-ux-design-guidelines.md            # Visual system, layout & UX guidelines
├── index.html                            # HTML entry point, fonts & anti-flash theme script
├── metadata.json                         # Application metadata
├── package.json                          # Dependencies and npm scripts
├── tsconfig.json                         # TypeScript compiler configuration
├── vite.config.ts                        # Vite configuration
└── src/
    ├── main.tsx                          # React root mount entry point
    ├── App.tsx                           # Hash router, shared state, stopwatch/timer engines
    ├── index.css                         # Tailwind v4 setup, theme tokens, animations & full-screen stage CSS
    ├── types.ts                          # Shared TypeScript interfaces and union types
    ├── utils/
    │   └── time.ts                       # Time formatting helpers & Web Audio chime synthesizer
    └── components/
        ├── Header.tsx                    # Top-left floating hamburger menu with 10s auto-hide
        ├── ClockPage.tsx                 # Full-screen real-time clock view
        ├── ClockGalleryPage.tsx          # Searchable, filterable 20-style live gallery & modal
        ├── StopwatchPage.tsx             # Full-screen precision stopwatch & lap table
        ├── TimerPage.tsx                 # Full-screen countdown timer, steppers & presets
        ├── SettingsPage.tsx              # Two-column style customization & preferences
        ├── AboutPage.tsx                 # Full-width About us page & shortcut reference
        └── clocks/
            ├── ClockRenderer.tsx         # Unified dispatcher for all 20 clock styles
            ├── registry.ts               # Metadata catalog, categories, dot & gradient presets
            ├── neonPalettes.ts           # Color palettes for neon and particle styles
            ├── AnalogClockVariants.tsx   # Classic, Skeleton, Wooden, Roman, Bauhaus, Railway & Glass dials
            ├── AcrylicClock.tsx          # 3D transparent acrylic LED clock
            ├── FlipClock.tsx             # Retro mechanical split-flap clock
            ├── FlipDigitCard.tsx         # Reusable 3D animated split-flap digit card
            ├── NeonClock.tsx             # Animated glowing neon digital clock
            ├── FuturisticClocks.tsx      # Holographic, HUD Interface, Dot Matrix & Nixie Tube clocks
            ├── CreativeClocks.tsx        # Liquid, Particle (canvas), Morphing & Circular Progress clocks
            └── ArtisticClocks.tsx        # Typography & Gradient clocks
```

---

## Privacy & Browser Support

- **Privacy:** Runs 100% client-side. No cookies, no accounts, no network telemetry.
- **Browser Support:** Modern evergreen releases of Chrome, Edge, Firefox, and Safari supporting CSS custom properties, `dvh` viewport units, HTML5 Canvas, SVG, and Web Audio API.
- **Reduced Motion:** Honors `prefers-reduced-motion: reduce` automatically across all animations and analog clock ticks.
