---
name: InfraGuard Web
description: Blueprint drawing sheet for an open source, authorization-first security CLI.
colors:
  sheet: "oklch(35% 0.105 256)"
  sheet-2: "oklch(31% 0.1 257)"
  sheet-3: "oklch(26.5% 0.095 258)"
  line-ink: "oklch(97% 0.012 240)"
  line-ink-2: "oklch(90% 0.025 242)"
  line-muted: "oklch(82% 0.04 244)"
  keyline: "oklch(93% 0.02 240 / 0.6)"
  keyline-faint: "oklch(93% 0.02 240 / 0.3)"
  refusal: "oklch(84% 0.09 25)"
  whiteprint: "oklch(97.5% 0.006 240)"
  whiteprint-2: "oklch(95.5% 0.012 242)"
  whiteprint-3: "oklch(93% 0.018 244)"
  whiteprint-ink: "oklch(33% 0.105 256)"
  whiteprint-muted: "oklch(48% 0.07 255)"
  whiteprint-refusal: "oklch(48% 0.17 27)"
typography:
  display:
    fontFamily: "Chakra Petch, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 3.6vw + 1.2rem, 4.5rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.012em"
  headline:
    fontFamily: "Chakra Petch, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 2.2vw + 1rem, 3rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.012em"
  title:
    fontFamily: "Chakra Petch, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  code:
    fontFamily: "IBM Plex Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.75
rounded:
  none: "0px"
spacing:
  2xs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  2xl: "64px"
  3xl: "96px"
  4xl: "144px"
components:
  button-primary:
    backgroundColor: "{colors.line-ink}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "48px"
  button-secondary:
    textColor: "{colors.line-ink}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "48px"
---

# Design System: InfraGuard Web

## Overview

**Creative North Star: "The drawing sheet"**

InfraGuard shows you the plan before it touches anything, and the site is drawn the same way: a blueprint sheet where white line is the ink. Dark mode is the cyanotype (Prussian blue ground, white line). Light mode is the whiteprint (the same drawing reversed). Structure comes from keylines, not from layers of cards.

All 5 routes and the 404 page share the colours, type and shapes below. The landing page has its own layout classes in `src/pages/landing.css`, scoped under `.sheet`. The other routes use Tailwind utilities and the shared classes in `src/index.css`, and are denser.

**Key characteristics:**
- One ground colour and one line colour per theme.
- Square corners and no shadows.
- Uppercase `h1` and `h2` in Chakra Petch.
- Real product output as the landing page's picture.

## Colors

One blue and one white, swapped between themes. Token source: `src/tokens.css`.

### Primary
- **Sheet** (`--color-paper`; `--color-light-paper` in light): page ground.
- **Line ink** (`--color-ink`, `--color-accent`): text, rules, filled buttons and the focus ring. The accent is the ink; there is no separate accent hue.

### Neutral
- **Sheet 2 and 3** (`--color-paper-2`, `--color-paper-3`): section bands, code surfaces and figures.
- **Muted ink** (`--color-muted`): notes and metadata.
- **Keylines** (`--color-rule`, `--color-rule-2`): outer borders and inner dividers.

### Status
- **Refusal red** (`--color-danger`): blocked and refused states. Always paired with an icon or words.
- **Terminal tints** (`--color-terminal-cloud`, `-warn`, `-danger`, `-violet`): syntax and output inside code surfaces on the dark sheet. In light mode, cloud and violet fall back to ink.

`--color-cloud`, `--color-warn`, `--color-success` and `--color-violet` still exist for older utility classes but resolve to ink.

### Named rules
**The One Line Rule.** New UI uses the sheet and its ink. Do not add a second brand hue.

## Typography

**Display:** Chakra Petch 600, a drafted face for headings. **Body and labels:** IBM Plex Sans 400 to 600. **Code:** IBM Plex Mono 500. Fonts are self-hosted through `@fontsource` (latin only), imported in `src/main.tsx`.

### Hierarchy
- **Display and headline:** landing `h1` and `h2`, uppercase. Other routes size headings with Tailwind (`text-3xl` to `text-5xl`) and inherit the uppercase rule.
- **Title:** `h3`, sentence case.
- **Body:** 1rem at 1.55. Landing lead text is up to 1.25rem and 46ch wide.
- **Code:** commands, YAML, output, paths and exit codes. Also the measurement above a dimension line.

### Named rules
**The No Eyebrow Rule.** A heading has no small label above it.

## Layout

- Landing container is 80rem with `clamp(1rem, 3vw, 2rem)` padding. Other routes use Tailwind `max-w-7xl`.
- Landing sections are parted by one faint keyline, with `clamp(4rem, 8vw, 7.5rem)` vertical padding. `.band` sections step to sheet 2.
- Grid columns use `minmax(0, 1fr)`. The hero splits in two from 64rem; the register table stacks below 48rem.
- A drafting grid (120px on the landing hero, 48px in route headers) sits only behind those openings.

## Elevation & Depth

No shadows. Every shadow token is empty. Depth comes from a second keyline, a 2px ink rule, or a one-step change of sheet.

## Shapes

Radius is 0 everywhere, enforced by a global rule in `src/index.css`. This also squares dots and pill-shaped badges. Borders are 1px; table heads and list openings use 2px ink.

## Components

### Buttons
Square and line-drawn.
- **Landing** (`.btn`): 48px high with a 1px ink border. `.btn--primary` fills with ink. Hover changes the fill over 220ms.
- **Other routes and navigation** (`.keycap-primary`, `.keycap-secondary`): flat, lift 1px on hover and sink 2px on press.
- **Focus:** 2px ink outline, 2px offset, no transition.
- **Primary action:** install on the landing page; GitHub in the navigation.

### Command line (`.cmd`)
The command in a bordered sheet-3 field with its own filled Copy button, stacked below 30rem. Long paths wrap after a slash.

### Figure and dimension line
`.fig` is a double keyline around real output, captioned with what it is. `.dim` is a ticked dimension line that draws once; its label states a true measurement.

### Register table and ruled columns
A keylined table with a 2px head rule (landing), and `.cols` or `.steps`: content parted by rules instead of cards.

### Panels (other routes)
`.surface-card`, `.surface-alt` and `.cut-panel` render as flat bordered blocks. `.code-surface` with `.code-header` holds code.

### Navigation and headers
A sticky ruled bar with four links. Its background is 90% sheet with a backdrop blur, the one blur on the site. Routes open with `PageHeader` (breadcrumb, title, description, optional actions) and use `SectionHeader` inside.

## Do's and Don'ts

### Do:
- **Do** take colours and fonts from `src/tokens.css`.
- **Do** check both themes; the light one is not automatic.
- **Do** label examples as examples, and mark shortened output as shortened.
- **Do** keep a `prefers-reduced-motion` fallback for any motion.

### Don't:
- **Don't** add rounded corners, shadows, gradients or blur panels.
- **Don't** invent metrics, testimonials, logos or command output.
- **Don't** set body text or labels in mono.
- **Don't** add small labels above headings.
