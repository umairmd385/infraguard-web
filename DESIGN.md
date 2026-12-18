# InfraGuard Web Design System (Hallmark Vantage + Cobalt System)

**Mode**: `redesign` (ground-up structural & motion craft refresh preserving all 11 routes and tests)  
**Genre**: `modern-minimal` (dual-polar technical instrumentation: Dark Vantage + Light Cobalt)  
**Primary Palette**:
- Dark Paper (`--color-paper`): `oklch(14.5% 0.016 248)` (deep obsidian slate)
- Dark Elevated Surface (`--color-paper-2`): `oklch(18.5% 0.021 248)`
- Dark Verification Signal (`--color-accent`): `oklch(77.5% 0.135 178)` (calibrated cyan-teal) with `--color-accent-ink`: `oklch(15% 0.03 195)`
- Light Paper (`--color-light-paper`): `oklch(98.4% 0.005 250)` (cool drafting paper)
- Light Primary Signal (`--color-light-accent`): `oklch(50.5% 0.175 255)` (precision cobalt) with `--color-light-accent-ink`: `oklch(98.8% 0.004 250)`

**Typography**:
- Display (`--font-display`): `Familjen Grotesk`, tabular figures, balanced wrapping, tight display tracking (`-0.025em`)
- Body / UI Labels (`--font-body`): `IBM Plex Sans`, crisp open counters (`16px` body base, `1.55` leading), sentence-case untracked labels
- Code / CLI / Paths (`--font-outlier` / `--font-mono`): `JetBrains Mono` reserved strictly for commands, YAML, Go packages, hashes, and exit codes

**Craft & Motion Rules**:
- Hairline structural containment (`.corner-ticks` corner L-brackets, `.cut-panel` chamfered frames, ruled horizontal ledgers instead of identical rounded card grids)
- Mechanical tactile keycaps (`.keycap-primary`, `.keycap-secondary`) with physical 3px bottom lip, `-1px` hover lift, and `2px` press sink
- Purposeful hardware-accelerated motion only: real-time ASCII/grid boundary field canvas (`BoundaryFieldCanvas`, pauses off-screen), SVG boundary signal routing, dual-pane YAML-to-contract elbow traces (`YamlContractBinder`), interactive 7-stage execution timeline ruler, and document scroll spine (`scroll(root)`)
- Global `<MotionConfig reducedMotion="user">` plus CSS `@media (prefers-reduced-motion: reduce)` fallbacks
- Zero fabricated telemetry, zero report-based content, zero raw color literals outside `src/tokens.css`
