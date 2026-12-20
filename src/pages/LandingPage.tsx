/* motion-site · profile: product-ui · archetype: visual-product-showcase · patterns: staggered-hero-settle·before-after-topology·numbered-platform-pillars·interactive-chokepoint-graph·bento-reveal·press-tactile · critique: P5 T5 C5 R5 A5 V5 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Check,
  Copy,
  Download,
  ExternalLink,
  Terminal,
  User,
} from 'lucide-react';
import { AttackPathVisualizer } from '../components/AttackPathVisualizer';
import { BoundaryFieldCanvas } from '../components/BoundaryFieldCanvas';
import { ChallengeTopologyBand } from '../components/ChallengeTopologyBand';
import { HeroGraphic } from '../components/HeroGraphic';
import { InfrastructureExplorer } from '../components/InfrastructureExplorer';
import { PlatformPillarsBand } from '../components/PlatformPillarsBand';
import { ProofBento } from '../components/ProofBento';
import { YamlContractBinder } from '../components/YamlContractBinder';
import { PRODUCT_STATUS, RELEASE_META } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

const HERO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const BOUNDARY_PRIMITIVES = [
  { label: 'openat2 + renameat2', meta: 'Host FD safety' },
  { label: 'NetGuard DNS Pin', meta: 'Anti-rebinding / SSRF' },
  { label: 'SHA-256 Grants', meta: 'Lease & TXT proof' },
  { label: 'CLONE_NEWNET Sandbox', meta: 'Manifest-pinned tools' },
  { label: 'CycloneDX 1.5 SBOM', meta: 'Go 1.27.4 inventory' },
  { label: 'ext4 Chain + ig-anchor-1', meta: 'Tamper-evident proof' },
] as const;

const AGENT_SPEC_MARKDOWN = `# InfraGuard (Pre-v1.0) — Authorization-First Infrastructure Security Framework

License: ${RELEASE_META.license}
Runtime Target: ${RELEASE_META.kernelMin}
Repository: ${RELEASE_META.repoUrl}

## Summary
InfraGuard validates declared targets, enforces fail-closed authorization and NetGuard egress boundaries, inspects edge/repo/offline cloud & Kubernetes JSON snapshots, correlates attack chains, and seals tamper-evident audit trails.

## Shipped CLI Commands (${PRODUCT_STATUS.implementedCommands.length})
${PRODUCT_STATUS.implementedCommands.map((cmd) => `- \`infraguard ${cmd}\``).join('\n')}

## Deterministic Exit Precedence
- Exit 6: Host environment or Linux kernel incompatibility (GODEBUG, SSL_CERT_FILE, missing openat2/renameat2)
- Exit 5: Requested capability unmet on current target/runtime
- Exit 4: Target or artifact integrity mismatch
- Exit 3: Authorization grant, scope, or DNS TXT proof refusal
- Exit 2: Strict single-document YAML configuration syntax or schema violation
- Exit 1: Internal unexpected failure (panic recovered cleanly without secret leakage)
- Exit 0: Requested command completed within declared contract boundaries

## Guardrail Invariants
- Never grants internal access from external discovery findings.
- Cloud, Kubernetes, and host modules inspect offline JSON snapshots and degrade to SKIPPED connector_unavailable when inputs are omitted.
- External binaries remain disabled unless matched against SHA-256 records in internal/sandbox/manifest.json.
- Conservative run diffing blocks marking prior findings as resolved when completeness is below threshold.

## Open Pre-v1.0 Release Gates
- O-4 independent external security review.
- Hardware power-loss durability bench validation on ext4 ledgers.`;

export function LandingPage() {
  const shouldReduceMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState<'human' | 'agent'>('human');
  const [copiedSpec, setCopiedSpec] = useState(false);

  usePageMeta({
    title: 'InfraGuard: Security-First Infrastructure Assessment Framework',
    description:
      'Find multi-layer attack paths before attackers chain them. Fail-closed Go assessment framework combining edge checks, offline cloud and cluster snapshots, and tamper-evident off-host proof.',
  });

  async function handleCopyAgentSpec() {
    try {
      await navigator.clipboard.writeText(AGENT_SPEC_MARKDOWN);
      setCopiedSpec(true);
      window.setTimeout(() => setCopiedSpec(false), 1800);
    } catch {
      setCopiedSpec(false);
    }
  }

  return (
    <div className="relative">
      {/* Top Blueprint Mode Utility Strip (KongHQ Human / Agent Switcher) */}
      <div className="border-b border-rule bg-paper-2">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-secondary">
            <span aria-hidden="true" className="font-mono text-accent-emerald">
              //
            </span>
            <span>
              Pre-v1.0 Candidate on Linux 5.6+ ext4 (12 CLI subcommands, R1/R3 containment)
            </span>
          </div>

          <div
            role="group"
            aria-label="Page presentation mode"
            className="inline-flex items-center rounded-full border border-rule-2 bg-paper p-0.5 text-xs"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'human'}
              onClick={() => setViewMode('human')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold transition-colors ${
                viewMode === 'human'
                  ? 'bg-accent text-accent-ink'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              <User className="h-3 w-3" aria-hidden="true" />
              <span>Human View</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'agent'}
              onClick={() => setViewMode('agent')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold transition-colors ${
                viewMode === 'agent'
                  ? 'bg-accent text-accent-ink'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              <Bot className="h-3 w-3" aria-hidden="true" />
              <span>Agent / llms.txt</span>
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'agent' ? (
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
            <div>
              <div className="font-mono text-xs font-semibold text-accent-cyan">
                MACHINE-READABLE TECHNICAL BRIEF (LLMS.TXT)
              </div>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                InfraGuard Agent Specification
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyAgentSpec}
                className="keycap-primary inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 text-xs font-semibold"
              >
                {copiedSpec ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copied Markdown</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy spec</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('human')}
                className="keycap-secondary inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2 text-xs font-semibold text-primary"
              >
                <span>Visual view</span>
              </button>
            </div>
          </div>

          <pre className="code-surface mt-6 overflow-x-auto rounded-lg p-5 font-mono text-xs leading-relaxed sm:p-6">
            <code style={{ color: 'var(--color-terminal-ink)' }}>{AGENT_SPEC_MARKDOWN}</code>
          </pre>
        </section>
      ) : (
        <>
          {/* 1. Iconic Hero Stage: Buyer Outcome Lead + Live Telemetry Workbench + Anchored Boundary Strip */}
          <section className="hero-atmosphere relative overflow-hidden pb-12 pt-10 sm:pt-14 lg:pb-16">
            <BoundaryFieldCanvas />
            <div aria-hidden="true" className="hero-contours pointer-events-none absolute inset-0" />

            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                {/* Left Lead: Clear Hook, Subhead & Focused Actions */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    shouldReduceMotion ? { duration: 0 } : { duration: 0.52, ease: HERO_EASE }
                  }
                  className="min-w-0 lg:col-span-5"
                >
                  <div className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3.5 py-1 text-xs font-semibold text-accent-emerald">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                    <span>Authorization-first infrastructure security</span>
                  </div>

                  <h1 className="mt-5 max-w-[12ch] font-display text-5xl font-semibold leading-[0.98] tracking-tight text-primary sm:text-6xl xl:text-[4.25rem]">
                    Find the path.
                    <br />
                    <span className="text-accent-emerald">Break the chain.</span>
                  </h1>

                  <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-secondary sm:text-lg">
                    Correlate authorized edge checks with offline AWS, Kubernetes, and host
                    snapshots to see how weaknesses connect, and which fix stops the chain.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      to="/#attack-path"
                      className="keycap-primary inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap px-5 py-3 text-sm font-semibold transition-transform duration-150 ease-out active:scale-[0.97]"
                    >
                      <span>Explore attack paths</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    <Link
                      to="/playground"
                      className="keycap-secondary inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap px-5 py-3 text-sm font-semibold text-primary transition-transform duration-150 ease-out active:scale-[0.97]"
                    >
                      <Terminal className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
                      <span>Try the YAML playground</span>
                    </Link>
                  </div>

                  {/* Verifiable product facts, not unsubstantiated performance claims. */}
                  <ul className="mt-9 grid grid-cols-3 divide-x divide-rule border-y border-rule py-4">
                    <li className="pr-3 sm:pr-5">
                      <div className="font-display text-2xl font-semibold tracking-tight text-primary sm:text-4xl">
                        {PRODUCT_STATUS.implementedCommands.length}
                      </div>
                      <div className="mt-1 text-[0.68rem] font-medium leading-snug text-secondary sm:text-xs">
                        CLI commands shipped
                      </div>
                    </li>
                    <li className="px-3 sm:px-5">
                      <div className="whitespace-nowrap font-display text-2xl font-semibold tracking-tight text-primary sm:text-4xl">
                        4 hops
                      </div>
                      <div className="mt-1 text-[0.68rem] font-medium leading-snug text-secondary sm:text-xs">
                        in the sample attack path
                      </div>
                    </li>
                    <li className="pl-3 sm:pl-5">
                      <div className="font-display text-2xl font-semibold tracking-tight text-primary sm:text-4xl">
                        0
                      </div>
                      <div className="mt-1 text-[0.68rem] font-medium leading-snug text-secondary sm:text-xs">
                        network requests in plan mode
                      </div>
                    </li>
                  </ul>
                </motion.div>

                {/* Right Wide Interactive Product Workbench */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 0.62, delay: 0.1, ease: HERO_EASE }
                  }
                  className="min-w-0 lg:col-span-7"
                >
                  <p className="mb-2 flex items-center gap-2 text-xs font-medium text-secondary sm:text-sm">
                    <span aria-hidden="true" className="h-px w-5 bg-accent" />
                    Authorized scope, contained checks, verifiable report
                  </p>
                  <HeroGraphic />
                </motion.div>
              </div>

              {/* Anchored 6-Cell Boundary Primitives Strip (KongHQ Hero Logo Grid Rhythm) */}
              <div className="mt-12 border border-rule bg-paper/90">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2 text-xs font-semibold text-muted">
                  <span>Enforced security primitives shipped in binary</span>
                  <span className="font-mono text-accent-emerald">
                    Zero privilege assumptions
                  </span>
                </div>
                <div className="grid grid-cols-2 divide-y divide-rule sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0">
                  {BOUNDARY_PRIMITIVES.map((item) => (
                    <div key={item.label} className="px-4 py-3">
                      <div className="font-mono text-xs font-semibold text-primary">
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-[0.7rem] text-secondary">{item.meta}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 2. Interactive Without vs With InfraGuard Topology Switcher */}
          <ChallengeTopologyBand />

          {/* 3. Four Control-Plane Pillars (01/ - 04/ 38/62 Split Showcase) */}
          <PlatformPillarsBand />

          {/* 4. Signature Interactive Visual: Break Multi-Layer Chains with One Fix */}
          <AttackPathVisualizer />

          {/* 5. Asymmetric 4-Tile Bento + Coverage Micro-Charts + Team Role Workflow Switcher */}
          <ProofBento />

          {/* 6. Interactive Declarative Policy Binder */}
          <YamlContractBinder />

          {/* 7. Target Layers & Grant Explorer */}
          <InfrastructureExplorer />

          {/* 8. Transparent Pre-v1.0 Readiness Strip & High-Contrast Closing Masthead Banner */}
          <section className="border-t border-rule bg-paper-2 pt-16">
            <div className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
              <div className="grid gap-8 md:grid-cols-3 md:divide-x md:divide-rule">
                <div className="md:pr-6">
                  <div className="text-xs font-semibold text-accent-emerald">Single Binary CLI</div>
                  <p className="mt-2 text-sm leading-relaxed text-secondary">
                    All 12 CLI subcommands ship today on Linux 5.6+ ext4 with strict input checks
                    and CycloneDX 1.5 SBOM output.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold">
                    <Link
                      to="/architecture"
                      className="inline-flex items-center gap-1 text-primary hover:text-accent-emerald active:scale-[0.97]"
                    >
                      <span>Architecture</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/features"
                      className="inline-flex items-center gap-1 text-secondary hover:text-primary active:scale-[0.97]"
                    >
                      <span>Capabilities</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="md:px-6">
                  <div className="text-xs font-semibold text-accent-cyan">
                    Bring Your Snapshots &amp; Digests
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-secondary">
                    Cloud, Kubernetes, and host checks inspect offline JSON snapshots; external
                    binaries stay disabled until hash-pinned.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold">
                    <Link
                      to="/integrations"
                      className="inline-flex items-center gap-1 text-primary hover:text-accent-emerald active:scale-[0.97]"
                    >
                      <span>Integrations</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/use-cases"
                      className="inline-flex items-center gap-1 text-secondary hover:text-primary active:scale-[0.97]"
                    >
                      <span>Team roles</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="md:pl-6">
                  <div className="text-xs font-semibold text-accent-amber">Open Pre-v1.0 Gates</div>
                  <p className="mt-2 text-sm leading-relaxed text-secondary">
                    Independent external review (O-4) and hardware power-loss tests remain open
                    before a formal v1.0 release tag.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold">
                    <Link
                      to="/security"
                      className="inline-flex items-center gap-1 text-primary hover:text-accent-emerald active:scale-[0.97]"
                    >
                      <span>Security model</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/roadmap"
                      className="inline-flex items-center gap-1 text-secondary hover:text-primary active:scale-[0.97]"
                    >
                      <span>Roadmap</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* KongHQ-Inspired High-Contrast Closing CTA Banner */}
            <div className="border-t border-rule bg-accent py-12 text-accent-ink">
              <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
                <div className="max-w-xl">
                  <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                    Audit with proof, not assumptions.
                  </h2>
                  <p className="mt-2 text-sm opacity-90 sm:text-base">
                    Generate a strict YAML scope in seconds, inspect CLI usage, or verify release
                    artifacts.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/playground"
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border border-rule-2 bg-paper px-5 py-2.5 text-sm font-semibold text-primary shadow-sm transition-transform duration-150 ease-out hover:-translate-y-0.5 active:scale-[0.97]"
                  >
                    <Terminal className="h-4 w-4 text-accent-emerald" aria-hidden="true" />
                    <span>Open Playground</span>
                  </Link>
                  <Link
                    to="/docs"
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border border-rule-2 bg-paper-2 px-4 py-2.5 text-sm font-semibold text-primary transition-transform duration-150 ease-out hover:-translate-y-0.5 active:scale-[0.97]"
                  >
                    <BookOpen className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
                    <span>CLI Reference</span>
                  </Link>
                  <Link
                    to="/downloads"
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border border-rule-2 bg-paper-2 px-4 py-2.5 text-sm font-semibold text-primary transition-transform duration-150 ease-out hover:-translate-y-0.5 active:scale-[0.97]"
                  >
                    <Download className="h-4 w-4 text-accent-emerald" aria-hidden="true" />
                    <span>Downloads</span>
                  </Link>
                  <a
                    href={RELEASE_META.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border border-rule-2 bg-paper-2 px-4 py-2.5 text-sm font-semibold text-primary transition-transform duration-150 ease-out hover:-translate-y-0.5 active:scale-[0.97]"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
