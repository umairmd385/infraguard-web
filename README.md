# InfraGuard Web Portal

Official product website, interactive architecture explorer, infrastructure coverage explorer, client-side configuration playground, and documentation portal for **InfraGuard**.

> **Note:** This repository contains the frontend web portal only — **not** the Go-based InfraGuard security assessment engine (`infraguard`). InfraGuard is currently pre-release (`M1-E-R1`); it performs **no network assessment**, executes **no external scanner**, and accesses **no cloud or Kubernetes infrastructure**.

## Routes (11-Page Architecture)

| Route | Purpose |
|---|---|
| `/` | Product overview, CLI preview, lifecycle, interactive infrastructure explorer, FAQ |
| `/features` | Implemented capabilities (`M1-A`, `M1-B`, `M1-E-R1` libraries) vs. planned gates |
| `/architecture` | Interactive boundary pipeline, `openat2` path walk, and IMDS denylist |
| `/use-cases` | Engineering & security team roles and operational cadence |
| `/integrations` | Planned evaluation candidates & native modules (none currently supported) |
| `/docs` | Host requirements, CLI commands (`validate`, `plan`, `doctor`, `version`), YAML v1, grants |
| `/playground` | Educational client-side YAML v1 generator, refusal simulator, and exit codes (`/simulator` redirects here) |
| `/downloads` | Source build instructions and unsigned `M1-A` snapshot provenance (`/setup` redirects here) |
| `/roadmap` | Gated milestone roadmap (`M0`–`M10`), M1-A coverage, and import audit (`/verification` redirects here) |
| `/security` | Authorization vs. configuration model, audit ledger threat model, limitations, `SECURITY.md` |
| `/changelog` | Verified milestone progression (`M0` → `M1-A` → `M1-B` → `M1-E-R1`) |

## Tech Stack & Design System

- **Stack**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Framer Motion (`reducedMotion="user"`), Lucide React, React Router DOM 7, `oxlint`, Playwright + Axe.
- **Dual-Mode Portal View**: Defaults strictly to **`M1-E-R1`** (live core repository capabilities). A header/mobile toggle lets visitors switch to **`M10 Preview`** to inspect animated target-state `M0–M10` workflows, `netguard` containment, `M6` run-to-run state diffs (non-report CLI telemetry only), `M7–M9` cloud/Kubernetes/host presets, and Cosign/SPDX provenance.
- **Palette**:
  - **Dark (default)**: Deep Navy (`#080E18`), Surface (`#111C2D`), Border (`#26364B`), Primary Teal (`#43D9B5`), Cloud Blue (`#60A5FA` / `#79B8FF` WCAG AA text accent), Text (`#E5EDF8`)
  - **Light**: Clean high-contrast light surface (`#F8FAFC` / `#FFFFFF` / `#0F172A` / `#0D9488` / `#2563EB`)
- **Single Source of Truth**: Product milestone status, capability flags, and artifact metadata live in [`src/data/infraguard.ts`](src/data/infraguard.ts) (`PRODUCT_STATUS`, `M10_PREVIEW_STATUS`, `RELEASE_META`).

## Development & Verification

```bash
npm ci
npm run dev          # Local dev server
npm run lint         # oxlint
npm test             # Node unit tests (10 playground validation & YAML safety cases)
npm run build        # tsc -b && vite build
npm run preview      # Preview production bundle
npm run test:e2e     # Playwright multi-viewport, M10 Preview, theme, and WCAG 2.1 AA Axe suite (19 tests)
```

## Download Artifacts & Provenance

Files in `public/downloads/`:
- `infraguard-m1a-linux-amd64` — **Unsigned `M1-A` pre-release snapshot** (`linux/amd64`, behind current `M1-E-R1` source). Not production-ready.
- `example.yaml` — Sample YAML v1 baseline configuration
- `SHA256SUMS.txt` — SHA-256 digests (`shasum -a 256` / `sha256sum -c`)
- `LICENSE` — Apache-2.0 license

## Security & Deployment

- Deployment configs in [`vercel.json`](vercel.json) and [`public/_headers`](public/_headers) define strict CSP (`script-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`. Always verify live headers against the deployed origin after hosting changes.
- The configuration playground runs 100% client-side, never sends user-entered domains or configurations to any server or analytics endpoint, and does not replace validation by the real `infraguard` CLI.
