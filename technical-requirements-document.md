# Technical Requirements Document (TRD) — Vaazhka Oru Vattam Da

## 1. Purpose & Scope

This document defines the technical architecture, functional specifications, state management model, timing precision guarantees, persistence schema, performance targets, and verification standards for **Vaazhka Oru Vattam Da**, a full-screen Clock, Stopwatch & Timer web application.

The application is a client-side, single-page React + TypeScript application designed for distraction-free, full-screen timekeeping across desktop monitors, tablets, and mobile devices in both portrait and landscape orientations. No backend services, external APIs, user accounts, or analytics trackers are required.

---

## 2. Technology Stack

| Layer | Technology | Version / Notes |
| --- | --- | --- |
| UI Framework | React | `^19.0.1` |
| Language | TypeScript | `^7.0.2` (strict type checking via `tsc --noEmit`) |
| Build Tool & Dev Server | Vite | `^8.3.0` (`@vitejs/plugin-react` `^6.1.1`) |
| Styling | Tailwind CSS v4 | `^4.3.3` (`@tailwindcss/vite`, `@custom-variant dark`) |
| Iconography | `lucide-react` | `^0.546.0` |
| Typography | Google Fonts | `DM Sans` (UI), `IBM Plex Mono` (tabular numerals) |
| Audio Synthesis | Web Audio API | Native browser harmonic chime (zero external audio files) |
| Rendering Engines | SVG, HTML5 Canvas, CSS 3D | Vector dials, particle canvas, split-flap transforms |
| Persistence | Web Storage API (`localStorage`) | Local-only user preferences |

---

## 3. System Architecture

### 3.1 Routing & Shell
- Hash-based client routing (`#clock`, `#gallery`, `#stopwatch`, `#timer`, `#settings`, `#about`) handled in `src/App.tsx` via `window.location.hash` and `hashchange` listeners.
- Valid routes are typed as `RouteId = 'clock' | 'gallery' | 'stopwatch' | 'timer' | 'settings' | 'about'`. Invalid hashes safely default to `'clock'`.
- Document `<title>` updates dynamically per route (`<Page> · Vaazhka Oru Vattam Da`) and displays the live remaining countdown (`HH:MM:SS · Timer · Vaazhka Oru Vattam Da`) or `Time is up · Timer · Vaazhka Oru Vattam Da` when the timer is running or completed.
- The top-level shell renders a floating left-side menu (`Header.tsx`) and a full-width `<main>` container without narrow desktop width caps or persistent header chrome.

### 3.2 Shared State & Background Continuity
All persistent preferences and active timing engines live in `src/App.tsx` so navigating between pages **never interrupts** a running stopwatch or countdown timer:

- **Preferences State:** `theme`, `timeFormat`, `showSeconds`, `clockStyle`, `soundEnabled`, `customization`.
- **Stopwatch Engine:** `stopwatchRunning`, `stopwatchElapsedMs`, `laps`, backed by `swStartPerfRef` (`performance.now()`) and `swBaseElapsedRef`.
- **Timer Engine:** `durationHours`, `durationMinutes`, `durationSeconds`, `timerTotalMs`, `timerRemainingMs`, `timerStatus` (`'idle' | 'running' | 'paused' | 'completed'`), backed by `timerEndAtRef` (`Date.now() + remainingMs`).

---

## 4. Functional Requirements

### 4.1 Real-Time Clock (`#clock`)
- Synchronized directly to the device's local wall clock (`new Date()`).
- **Smooth Motion:** Uses `requestAnimationFrame` for analog dials, `hud`, and `progress` styles when `prefers-reduced-motion` is not enabled. Uses millisecond-aligned `setTimeout` ticks (`1000 - ms + 5`) for digital styles to minimize idle CPU usage.
- **Exact Analog Kinematics:**
  - Hour hand: `(hours % 12) * 30 + minutes * 0.5 + seconds * (0.5 / 60)` degrees.
  - Minute hand: `minutes * 6 + seconds * 0.1` degrees.
  - Second hand: `(seconds + ms / 1000) * 6` degrees.
- **Readout Synchronization:** Digital time, AM/PM period, weekday, full date, and short timezone label stay synchronized with the analog dial.
- Supports `12h` and `24h` formats via toggle directly on the Clock page and in Settings.

### 4.2 Clock Styles Collection & Gallery (`#gallery`)
- Implements **20 live clock styles** organized across **5 categories**:
  - **Classic:** `acrylic`, `flip`, `neon`, `classic`
  - **Premium:** `skeleton`, `wooden`, `roman`, `bauhaus`
  - **Futuristic:** `holographic`, `hud`, `dotmatrix`, `nixie`
  - **Creative:** `liquid`, `particle`, `morphing`, `progress`
  - **Minimal:** `railway`, `typography`, `glass`, `gradient`
- Unified dispatcher (`ClockRenderer.tsx`) renders any style with consistent props (`style`, `now`, `timeFormat`, `showSeconds`, `customization`, `timerActive`, `tzLabel`).
- SVG analog dials generate unique gradient/filter IDs with React `useId()` to prevent DOM ID collisions when multiple clocks render simultaneously in the gallery and preview modal.
- Gallery supports:
  - Live category filtering (`All`, `Classic`, `Premium`, `Futuristic`, `Creative`, `Minimal`).
  - Real-time search across name, category, description, and keywords.
  - Scaled live preview cards sharing a single interval timer (`1000ms` grid, `250ms` preview modal).
  - Full-size live preview modal (`Escape` or backdrop click to close).
  - Instant **Apply** across all pages and one-click **Default style** reset (`classic`).

### 4.3 Precision Stopwatch (`#stopwatch`)
- Uses `performance.now()` monotonic timestamps to eliminate `setInterval` drift.
- Tracks elapsed time to centisecond display precision (`HH:MM:SS.cc`).
- Supports **Start**, **Pause**, **Resume**, **Lap**, and **Reset**.
- Records unlimited laps with `id`, `lapNumber`, `splitMs`, and `totalMs`. Automatically highlights the fastest and slowest split once at least 2 distinct laps exist.
- Keyboard shortcuts (desktop):
  - `Space`: Start / Pause (ignores focused buttons/inputs).
  - `L`: Record lap (when running).
  - `R`: Reset (when elapsed time > 0).
- Adopts `acrylic`, `flip`, or `neon` styling dynamically and falls back to `classic` chronograph dial for the remaining styles so the dial is never blank.

### 4.4 Countdown Timer (`#timer`)
- Uses `Date.now()` target end timestamp (`timerEndAtRef`) so background tab throttling cannot cause missed expiration.
- Pairs `requestAnimationFrame` updates with a `250ms` safety `setInterval` check to guarantee prompt completion.
- Supports configurable **Hours** (`0–99`), **Minutes** (`0–59`), and **Seconds** (`0–59`) via direct numeric input or stepper buttons.
- Includes 6 quick presets: `1 min`, `5 min`, `10 min`, `15 min`, `25 min`, and `1 hr`.
- Synthesizes a gentle harmonic completion chime via Web Audio API (`playCompletionChime`), primed on user gesture (`primeAudioContext`) to comply with browser autoplay policies. Includes mute toggle.
- Adopts `acrylic`, `flip`, or `neon` styling dynamically and falls back to `classic` radial progress dial for the remaining styles.

### 4.5 Settings (`#settings`)
- Active style summary card with `Browse 20 styles` navigation and conditional `Default` reset.
- Contextual style-specific customization controls:
  - `acrylic`: LED brightness (`50–120%`).
  - `neon`: Palette (`cyan`, `violet`, `mint`, `amber`) and brightness (`50–120%`).
  - `dotmatrix`: Dot color (`emerald`, `red`, `cyan`, `amber`) and brightness (`50–100%`).
  - `particle`: Particle color (`cyan`, `violet`, `mint`, `amber`) and density (`low`, `medium`, `high`).
  - `gradient`: Gradient blend (`aurora`, `sunset`, `ocean`, `obsidian`).
- Shared preferences: Theme (`light` / `dark`), Time format (`12h` / `24h`), Seconds display (`On` / `Off`), Timer chime (`On` / `Off` + audio test button), and **Reset defaults**.

### 4.6 About Us (`#about`)
- Presents application overview, key metrics (`20` live clock styles, `5` categories, `3` precision modes, `100%` local & private), detailed feature breakdown, and desktop keyboard shortcut reference table.

### 4.7 Floating Auto-Hiding Navigation (`Header.tsx`)
- Top-left anchored compact hamburger menu (`fixed top-4 left-4 sm:top-6 sm:left-6`).
- No persistent header bar or horizontal dividing line.
- Auto-hides the menu button after **10 seconds** (`INACTIVITY_HIDE_MS = 10_000`) of inactivity while the menu is closed.
- Reappears immediately on `mousemove`, `pointermove`, `mousedown`, `touchstart`, or `keydown`.
- Houses navigation links (`Clock`, `Clock styles`, `Stopwatch`, `Timer`, `Settings`, `About us`) and the `Light mode` / `Dark mode` toggle.
- Displays a subtle indicator dot when Stopwatch or Timer is running on another page.

---

## 5. Data Schema & Persistence

All settings are stored exclusively in `window.localStorage` with safe `try/catch` guards for restricted browser contexts:

| Storage Key | Type / Values | Default |
| --- | --- | --- |
| `clock-app-theme` | `'light' \| 'dark'` | System `prefers-color-scheme` (fallback `'light'`) |
| `clock-app-time-format` | `'12h' \| '24h'` | `'12h'` |
| `clock-app-timer-sound` | `'true' \| 'false'` | `'true'` |
| `clock-app-style` | Valid `ClockStyle` string | `'classic'` |
| `clock-app-show-seconds` | `'true' \| 'false'` | `'true'` |
| `clock-app-customization` | JSON-serialized `ClockCustomization` | `{ acrylicBrightness: 100, neonPalette: 'cyan', neonBrightness: 100, dotColor: 'emerald', dotBrightness: 100, particleColor: 'cyan', particleDensity: 'medium', gradientPreset: 'aurora' }` |

Anti-flash bootstrap script in `index.html` reads `clock-app-theme` before React mounts to apply `.dark` on `<html>` without white flash.

---

## 6. Responsive Scaling Requirements

- **Viewport Units:** All stage classes use `min(...vw, ...dvh, max)` combinations to preserve strict aspect ratios and prevent clipping or scrollbars.
- **Desktop (`>= 1024px`):**
  - Analog clocks, Stopwatch classic dial, and Timer classic dial switch to horizontal **side-by-side** hero layouts with up to `720px` dials.
  - Wide digital displays (`acrylic`, `neon`) expand up to `1200–1240px`.
  - 6-digit `HH:MM:SS` Flip displays scale fluidly via CSS custom properties (`.flip-six-row`) so all 6 cards fill the desktop width without overflow.
  - Clock Styles Gallery spans full viewport width (`xl:grid-cols-4 2xl:grid-cols-5`, rendering a balanced 5×4 grid on 2XL screens).
  - Settings renders as a balanced two-column (`lg:grid-cols-12`) layout.
- **Landscape Mobile (`max-height: 580px` & `orientation: landscape`):** Switches analog clock, stopwatch, and timer views to side-by-side horizontal layouts bounded by `dvh`.
- **Tablet & Mobile Portrait:** Vertical centered stacking with touch-friendly button heights (`>= 36–48px`) and `overflow-x-clip` on the application shell.

---

## 7. Accessibility & Motion Standards

- Semantic landmarks: `<main>`, `<nav aria-label="Primary navigation">`, `<section aria-label="...">`, `<header>`, `<dl>`, `<table>`.
- Explicit ARIA attributes on interactive controls: `aria-pressed`, `aria-expanded`, `aria-haspopup`, `aria-current="page"`, `aria-modal="true"`, `aria-controls`, `role="tablist"`, `role="tab"`, `role="dialog"`.
- Visible high-contrast keyboard focus outlines (`focus-visible:outline-2`).
- Respects `prefers-reduced-motion: reduce` globally in `src/index.css` and switches clock ticks off `requestAnimationFrame`.
- Tabular numerals (`font-variant-numeric: tabular-nums`) eliminate layout jitter during time updates.

---

## 8. Build, Linting & Quality Checks

| Command | Action |
| --- | --- |
| `npm run dev` | Start Vite dev server on port `3000` (`--host=0.0.0.0`) |
| `npm run lint` | Run TypeScript type check (`tsc --noEmit`) |
| `npm run build` | Compile production bundle to `dist/` via Vite |
| `npm run preview` | Serve production `dist/` bundle locally |
| `npm run clean` | Remove build artifacts |

**Release Gate:** Both `npm run lint` and `npm run build` must succeed with zero errors before deployment.
