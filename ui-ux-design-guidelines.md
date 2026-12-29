# UI/UX Design Guidelines — Vaazhka Oru Vattam Da

## 1. Design Philosophy

**Vaazhka Oru Vattam Da** takes inspiration from **precision horological instruments** and **Swiss modernist typography**. Every visual decision serves legibility, calm atmosphere, and effortless full-screen presence:

- **Instrument over dashboard:** Time is always the unmistakable focal point. Secondary controls stay quiet, compact, and close at hand.
- **Zero visual clutter:** No persistent top header bar, no dividing rule across the viewport edge, no promotional banners, and no decorative status badges.
- **Physical authenticity:** Analog dials feature layered bevels, metallic bezels, inner recesses, realistic hand proportions, stacked pivot caps, and directional drop shadows. Digital styles reflect real-world materials (smoked acrylic glass, split-flap cards, neon tubes, vacuum filaments).
- **Respect for attention:** Navigation recedes automatically after 10 seconds of cursor inactivity so the screen behaves like a dedicated desk or wall clock.

---

## 2. Color System & Themes

The application supports first-class **Light** and **Dark** themes controlled via the left-side navigation menu or Settings. Theme switching uses Tailwind CSS v4 `@custom-variant dark` and CSS custom properties on `:root` / `html.dark`.

### 2.1 Core UI Palette

| Token | Light Mode | Dark Mode | Usage |
| --- | --- | --- | --- |
| Canvas Background | `#F6F7F9` | `#0B0D11` | Primary viewport surface |
| Elevated Surface | `#FFFFFF` | `#14161B` | Cards, controls, menus, modals |
| Subtle Surface | `#ECEEF2` | `#181B22` | Segmented toggle tracks, hover states |
| Border / Hairline | `#E2E5EA` | `#242933` | Dividers, input outlines, button strokes |
| Primary Text | `#111318` | `#F2F4F7` | Time numerals, headings, active labels |
| Secondary Text | `#5B616E` | `#959CA8` | Dates, descriptions, inactive tabs |
| Muted Text | `#7A818F` | `#6F7685` | Keyboard hints, subtle notes |
| Precision Accent | `#D93829` | `#F05242` | Second hand, active Pause state, progress arcs, focus rings |

### 2.2 Semantic Feedback Colors

| State | Light Mode | Dark Mode | Usage |
| --- | --- | --- | --- |
| Fastest Lap | `#15803D` | `#4ADE80` | Text indicator inside Stopwatch lap table |
| Slowest Lap | `#B91C1C` | `#F87171` | Text indicator inside Stopwatch lap table |
| Running Dot | `#D93829` | `#F05242` | Corner dot on menu button when another tool runs in background |

### 2.3 Realistic Classic Dial Tokens

Defined in `src/index.css`:
- **Light Theme:** Ivory/off-white dial (`#FCFBF7` → `#E1DDD1`), recessed inner dial, dark charcoal numerals (`#1C1E22`), polished silver bezel (`#FFFFFF` → `#8C939E`), dark faceted Dauphine hands, crimson second hand (`#C82D22`), soft natural drop shadows.
- **Dark Theme:** Deep charcoal dial (`#21242B` → `#0C0E11`), muted silver numerals (`#DFE4EC`), dark gunmetal bezel (`#646B78` → `#0A0C0F`), luminous silver hands, coral-red second hand (`#F04E40`), subtle upper-left glass highlight.

---

## 3. Typography

| Role | Font Family | Characteristics |
| --- | --- | --- |
| Interface & Headings | `DM Sans` | Clean geometric sans-serif; tight display tracking (`-0.025em` to `-0.035em`) |
| Time Readouts & Numerals | `IBM Plex Mono` | Applied via `.tabular-time` with `font-variant-numeric: tabular-nums` to prevent horizontal jitter |

### Fluid Type Scale
- **Hero Clock / Timer / Stopwatch Time:** `clamp(2.5rem, min(8.5vw, 9.5dvh), 5.75rem)` (classic paired readout) and up to `clamp(2.8rem, min(12vw, 17dvh), 9rem)` (full-screen Acrylic & Neon digits).
- **Page Headings (`h1`):** `clamp(1.85rem, 3vw, 2.6rem)` (`About us` hero up to `clamp(2rem, 4.5vw, 3.5rem)`).
- **Card Titles & Section Headings:** `15px–18px`, weight `600`.
- **Body Copy & Controls:** `13px–15px`, line-height `1.5–1.6` for comfortable reading.
- **Hints & Metadata:** `12px–13px`.

---

## 4. Layout & Full-Screen Responsive Principles

### 4.1 No Header Bar Pattern
- Navigation lives solely in a compact **40×40px floating menu button** anchored top-left (`top-4 left-4` on mobile, `top-6 left-6` on tablet/desktop).
- Content pages (`gallery`, `settings`, `about`) reserve `pt-20` on mobile/tablet and `lg:px-14 xl:px-20 lg:pt-14` on desktop so headings never collide with the menu trigger.
- Hero timing pages (`clock`, `stopwatch`, `timer`) vertically center within `min-h-[calc(100dvh-2.5rem)]` / `100dvh` with generous side padding.

### 4.2 Desktop Mode (`>= 1024px`)
- **Clock (Analog):** Side-by-side split — large circular dial on left (`min(50vw, 74dvh, 720px)`), bold digital readout, date, timezone, and `12-hour / 24-hour` toggle left-aligned on right.
- **Clock (Digital / Wide):** Centered full-width hero stage (`min(92vw, 1240px)`).
- **Stopwatch:** Large classic dial on left (`min(48vw, 74dvh, 680px)`) with digital time, controls, keyboard hint, and scrollable lap records on right; full-width LED/Neon/6-card Flip stages when those styles are active.
- **Countdown Timer:** Large radial progress dial on left with editable H:M:S steppers, action buttons, and quick preset grid on right; full-width LED/Neon/6-card Flip stages when active.
- **Clock Styles Gallery:** Edge-to-edge responsive grid reaching **5 columns on 2XL** screens (`5 × 4 = 20` exact symmetry with zero trailing empty slots). Live Preview modal expands up to `max-w-4xl`.
- **Settings:** Balanced two-column (`lg:grid-cols-12`) split pairing active style customization (left) with shared preferences (right).
- **About Us:** Editorial hero header, 4-column metric strip, 3-column feature overview grid, and 12-column keyboard shortcut reference table.

### 4.3 Tablet, Mobile & Landscape Support
- **Short Landscape (`max-height: 580px` & `orientation: landscape`):** Analog Clock, Stopwatch, and Timer automatically switch to horizontal side-by-side layouts sized against `dvh` so controls stay visible without scrolling.
- **Mobile Portrait:** Vertical stack with generous touch spacing, `overflow-x-clip`, and minimum `34–48px` tap targets on every button and segmented control.
- **Flip Cards (6-digit `HH:MM:SS`):** Driven by CSS custom property `--flip-w` inside `.flip-six-row` so card width, height, and font scale uniformly without wrapping or horizontal overflow.

---

## 5. Interaction & Motion Guidelines

| Interaction | Behavior | Timing / Easing |
| --- | --- | --- |
| Menu Icon Auto-Hide | Fades out after `10s` idle when closed; instant reveal on activity | `duration-500` opacity |
| Menu Popover | Smooth scale + opacity from top-left anchor (`origin-top-left`) | `duration-150` |
| Page / Style Switch | Soft fade & lift via `.digit-enter` | `220ms cubic-bezier(0.16, 1, 0.3, 1)` |
| Split-Flap Card Flip | 3D X-axis top fold + delayed bottom unfold | `240ms` fold + `280ms` unfold |
| Analog Second Hand | Continuous sweep synced to system milliseconds | `requestAnimationFrame` |
| Button Press | Subtle tactile press feedback | `active:scale-[0.98]` |
| Reduced Motion | Global override respects `prefers-reduced-motion: reduce` | `0.01ms` duration |

---

## 6. Component & Control Standards

- **Segmented Toggles:** Soft track (`#ECEEF2` / `#14161B`) with crisp elevated active thumb (`#FFFFFF` / `#232732`). Used consistently for `12-hour / 24-hour`, `Light / Dark`, `On / Off`, and particle density.
- **Primary Action Buttons:** Solid charcoal in light mode (`#111318`) / crisp off-white in dark mode (`#F2F4F7`). Active destructive/pause state switches to precision accent (`#D93829` / `#F05242`).
- **Secondary Action Buttons:** Hairline-bordered neutral surfaces matching the active theme.
- **Gallery Cards:** Uniform `180px` live-scaled preview stage with subtle background contrast tuned for dark clocks (`neon`, `holographic`, `hud`, `dotmatrix`, `nixie`, `particle`, `skeleton`) vs. light/neutral clocks. Active card displays a crisp border highlight and `Active` indicator.
- **Zero Duplicate Clutter:** The `Clock styles` link resides in the navigation menu and Settings rather than cluttering the Clock face view.

---

## 7. Accessibility Checklist

1. Contrast meets WCAG AA for all primary/secondary text and interactive controls across both themes.
2. Focus rings (`focus-visible:outline-2`) use the high-contrast precision accent and never depend on hover alone.
3. No critical information is conveyed by color alone (fastest/slowest laps display text labels; active style displays `Active` / `Selected`; running background tools show `Running` inside the menu).
4. All icon-only buttons (`Menu`, `Close`, `Mute/Unmute`, `Test chime`, `Clear search`, steppers) include descriptive `aria-label` attributes.
5. `Escape` reliably dismisses both the navigation menu and the full-size clock preview modal.
