import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Download,
  ExternalLink,
  Layers,
  Pause,
  Play,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { BoundaryFieldCanvas } from '../components/BoundaryFieldCanvas';
import { HeroGraphic } from '../components/HeroGraphic';
import { InfrastructureExplorer } from '../components/InfrastructureExplorer';
import { YamlContractBinder } from '../components/YamlContractBinder';
import { CopyButton } from '../components/ui/CopyButton';
import { SectionHeader } from '../components/ui/SectionHeader';
import {
  CANDIDATE_INTEGRATIONS,
  FAQ_ITEMS,
  M10_PREVIEW_STATUS,
  MILESTONES,
  PRODUCT_STATUS,
  RELEASE_META,
  USE_CASES,
} from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePortalMode } from '../context/usePortalMode';

const BENEFITS = [
  {
    index: '01',
    pkg: 'internal/netguard',
    title: 'Understand external attack surface',
    status: 'Planned (M2 / M3)',
    description:
      'Inspect public DNS, email posture (SPF, DKIM, and DMARC), TLS chains, and HTTP security headers under explicit declared scope and DNS dial-time pinning.',
  },
  {
    index: '02',
    pkg: 'modules M7-M9',
    title: 'Identify infrastructure weaknesses',
    status: 'Planned (M2 - M9)',
    description:
      'Surface unintended network exposure, weak transport security, overly permissive cloud IAM policies, and privileged Kubernetes workloads.',
  },
  {
    index: '03',
    pkg: 'internal/config + planner',
    title: 'Reduce fragmented multi-tool work',
    status: 'Foundation Built (M1-B)',
    description:
      'Combine strict YAML v1 configs, explicit scope grants, and offline execution planning (`infraguard plan`) inside one unified binary.',
  },
  {
    index: '04',
    pkg: 'internal/evidence',
    title: 'Prioritize findings with bounded evidence',
    status: 'Library Built (M1-E-R1)',
    description:
      'Structured severity, confidence tiers, and strict redacted evidence validation designed to eliminate noisy unverified dumps and credential leakage.',
  },
  {
    index: '05',
    pkg: 'internal/audit',
    title: 'Tamper-evident audit records',
    status: 'Library Built (M1-E-R1)',
    description:
      'Hash-chained SQLite WAL audit ledger and explicit completeness ratios so partial, timed-out, or cancelled runs never read as green.',
  },
  {
    index: '06',
    pkg: 'internal/diff',
    title: 'Verify remediation over time',
    status: 'Planned (M6)',
    description:
      'Repeat authorized assessments after remediation changes to track newly introduced, persistent, and resolved security issues.',
  },
] as const;

const LIFECYCLE_STEPS = [
  {
    step: '01',
    label: 'Authorized Scope',
    state: 'M1-B Accepted',
    pkg: 'internal/config',
    precondition: 'Canonical domains and CIDRs parsed under strict YAML v1 schema.',
    emits: 'Normalized immutable TargetSet with SSRF/IMDS addresses rejected.',
    failClosed: 'Exit 2 on URL syntax, unknown YAML keys, or cloud metadata hosts.',
  },
  {
    step: '02',
    label: 'Authorization Policy',
    state: 'M1-B Accepted',
    pkg: 'internal/authz',
    precondition: 'Public baseline or private grant file digest verified before run.',
    emits: 'Immutable AuthzSnapshot bound to target hash and lease window.',
    failClosed: 'Exit 6 on missing private-network grant or altered grant file.',
  },
  {
    step: '03',
    label: 'Execution Planning',
    state: 'M1-B (plan)',
    pkg: 'internal/planner',
    precondition: 'Compiled scope, rate limits, and selected module set validated.',
    emits: 'Deterministic offline ExecutionPlan with zero DNS lookups or sockets.',
    failClosed: 'Exit 6 if requested activity exceeds current milestone gate.',
  },
  {
    step: '04',
    label: 'Native & Sandboxes',
    state: 'M2-M4 Planned',
    pkg: 'internal/netguard',
    precondition: 'Dial-time DNS pinning, SSRF denylist, and seccomp profile loaded.',
    emits: 'Bounded raw probe telemetry under explicit TCP/HTTP rate budgets.',
    failClosed: 'Dial drops immediately on DNS rebinding to RFC1918/link-local.',
  },
  {
    step: '05',
    label: 'Evidence Validation',
    state: 'M1-E-R1 Library',
    pkg: 'internal/evidence',
    precondition: 'Raw bytes scrubbed for secrets and truncated to size bounds.',
    emits: 'Normalized Finding records with S01-S20 coverage semantics.',
    failClosed: 'Incomplete or capped probes mark conclusive_ratio < threshold.',
  },
  {
    step: '06',
    label: 'Audit & Remediation',
    state: 'M1-E / M5',
    pkg: 'internal/audit',
    precondition: 'SQLite WAL storage directory verified via Linux openat2 + renameat2.',
    emits: 'Hash-chained audit ledger with actionable prioritized remediation.',
    failClosed: 'Refuses symlink traversal, non-regular files, or foreign UID ownership.',
  },
  {
    step: '07',
    label: 'Reassessment',
    state: 'M6 Planned',
    pkg: 'internal/diff',
    precondition: 'Previous sealed baseline run handle and current snapshot loaded.',
    emits: 'Deterministic delta showing introduced, resolved, and sticky findings.',
    failClosed: 'Exit 5 if conclusive ratio falls below policy minimum.',
  },
] as const;

export function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [autoCycle, setAutoCycle] = useState(false);
  const [cyclePaused, setCyclePaused] = useState(false);
  const { isM10Preview } = usePortalMode();
  const activeStatus = isM10Preview ? M10_PREVIEW_STATUS : PRODUCT_STATUS;

  usePageMeta({
    title: 'InfraGuard: Security-First Infrastructure Assessment Framework',
    description:
      'Understand your infrastructure. Strengthen its security. A fail-closed, Go-based infrastructure security assessment framework for DevOps, Cloud, SRE, and Security Engineers.',
  });

  useEffect(() => {
    if (!autoCycle || cyclePaused) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const timer = window.setInterval(() => {
      setActiveStageIdx((prev) => (prev + 1) % LIFECYCLE_STEPS.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [autoCycle, cyclePaused]);

  const quickCmd = isM10Preview
    ? 'env -u SSL_CERT_FILE -u SSL_CERT_DIR -u GODEBUG ./bin/infraguard run --config "$HOME/infraguard-config/prod.yaml"'
    : 'env -u SSL_CERT_FILE -u SSL_CERT_DIR -u GODEBUG ./bin/infraguard doctor';

  const heroSummary = isM10Preview ? (
    <>
      Fail-closed security assessments via <code className="text-accent-emerald">run</code> and{' '}
      <code className="text-accent-emerald">diff</code>.
    </>
  ) : (
    <>
      Fail-closed Go core delivering offline{' '}
      <code className="text-accent-emerald">validate</code>,{' '}
      <code className="text-accent-emerald">plan</code>, and{' '}
      <code className="text-accent-emerald">doctor</code>.
    </>
  );

  const activeStage = LIFECYCLE_STEPS[activeStageIdx];

  return (
    <div className="relative">
      {/* Hero Stage: Asymmetric Editorial Lead + Wide Telemetry Workbench */}
      <section className="relative overflow-hidden pb-14 pt-8 sm:pt-10 lg:pb-16">
        <BoundaryFieldCanvas />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Top Asymmetric Editorial Row */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="grid gap-6 border-b border-rule pb-8 lg:grid-cols-12 lg:items-end"
          >
            <div className="min-w-0 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-secondary">
                <span
                  className={`tabular-nums inline-flex items-center gap-2 rounded border px-2.5 py-0.5 font-semibold ${
                    isM10Preview
                      ? 'border-cloud/45 bg-cloud/15 text-accent-cyan'
                      : 'border-accent/35 bg-accent/10 text-accent-emerald'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${isM10Preview ? 'bg-cloud' : 'bg-accent'}`}
                  />
                  {activeStatus.currentMilestone}
                </span>
                <span className="surface-alt rounded px-2.5 py-0.5 font-mono text-xs">
                  Go {RELEASE_META.goVersion}, {RELEASE_META.license}
                </span>
              </div>

              <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-primary sm:text-5xl">
                Understand your infrastructure. Strengthen its security.
              </h1>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <p className="max-w-lg text-base leading-relaxed text-secondary">
                {heroSummary}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <Link
                  to="/architecture"
                  className="keycap-primary inline-flex items-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-semibold"
                >
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>Explore the framework</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/docs"
                  className="keycap-secondary inline-flex items-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-semibold text-primary"
                >
                  <BookOpen className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
                  <span>Documentation</span>
                </Link>

                <a
                  href={RELEASE_META.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="keycap-secondary inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2.5 text-sm font-medium text-secondary hover:text-primary"
                >
                  <Terminal className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
                  <span>GitHub</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>

          {/* Bottom Wide Instrumentation Stage */}
          <div className="mt-7 grid items-stretch gap-6 lg:grid-cols-12">
            {/* Left Spec Deck: Quick Copy + Exit Contract + Verified Kernel Counters */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="surface-card cut-panel flex min-w-0 flex-col justify-between p-5 lg:col-span-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-muted">
                  <span className="font-semibold text-primary">Startup &amp; Exit Contract</span>
                  <span className="font-mono text-accent-emerald">Linux 5.6+</span>
                </div>

                {/* Inline Quick-Copy Command */}
                <div className="code-surface mt-3 flex items-center justify-between gap-2 rounded px-3.5 py-2">
                  <div
                    tabIndex={0}
                    className="flex min-w-0 items-center gap-2 overflow-x-auto font-mono text-xs text-terminal-ink"
                  >
                    <span className="select-none text-terminal-accent">$</span>
                    <code className="whitespace-nowrap">{quickCmd}</code>
                  </div>
                  <CopyButton text={quickCmd} label="Copy" />
                </div>

                {/* Deterministic Exit Precedence Strip */}
                <div className="mt-4 divide-y divide-rule border-y border-rule text-xs">
                  <div className="flex items-center justify-between py-2">
                    <code className="font-mono font-semibold text-accent-emerald">Exit 0</code>
                    <span className="text-secondary">Valid offline plan or probe passed</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <code className="font-mono font-semibold text-accent-amber">Exit 2</code>
                    <span className="text-secondary">Strict YAML syntax or SSRF target block</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <code className="font-mono font-semibold text-accent-amber">Exit 3</code>
                    <span className="text-secondary">Missing or expired private scope grant</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <code className="font-mono font-semibold text-accent-rose">Exit 6</code>
                    <span className="text-secondary">Hostile env var or missing openat2 kernel</span>
                  </div>
                </div>
              </div>

              {/* Corner-Tick Telemetry Cells */}
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="corner-ticks bg-paper-3 p-2.5">
                  <div className="text-xs text-muted">Fuzz Corpus</div>
                  <div className="tabular-nums mt-0.5 font-display text-base font-semibold text-primary">
                    26.8M+
                  </div>
                </div>
                <div className="corner-ticks bg-paper-3 p-2.5">
                  <div className="text-xs text-muted">Syscall Walk</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-accent-emerald">
                    openat2
                  </div>
                </div>
                <div className="corner-ticks bg-paper-3 p-2.5">
                  <div className="text-xs text-muted">
                    {isM10Preview ? 'NetGuard Dial' : 'Net / Exec'}
                  </div>
                  <div className="tabular-nums mt-0.5 font-display text-base font-semibold text-primary">
                    {isM10Preview ? 'Pinned' : '0 calls'}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Wide Deterministic Execution Workbench */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="min-w-0 lg:col-span-7"
            >
              <HeroGraphic />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Architectural Guarantee Ledger */}
      <section className="border-t border-rule bg-paper-2 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            {/* Left Pinned Summary */}
            <div className="lg:sticky lg:top-24 lg:col-span-5">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
                Separate packages, narrow permissions
              </h2>
              <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-secondary sm:text-base">
                Host safety checks, authorization parsing, and evidence redaction run in separate Go
                packages. Each boundary validates its inputs before passing data downstream.
              </p>

              <dl className="mt-7 divide-y divide-rule border-y border-rule text-xs">
                <div className="flex items-center justify-between py-3">
                  <dt className="text-secondary">Accepted Foundations</dt>
                  <dd className="font-medium text-accent-emerald">M0, M1-A, M1-B</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-secondary">Current Library Integration</dt>
                  <dd className="font-medium text-accent-cyan">M1-E-R1 (pending acceptance)</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-secondary">Network / Scanner Execution</dt>
                  <dd className="font-medium text-primary">
                    {isM10Preview ? 'Unlocked in M10 Preview' : 'Gated until M2 - M4'}
                  </dd>
                </div>
              </dl>

              <div className="mt-6">
                <Link
                  to="/features"
                  className="keycap-secondary inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2.5 text-xs font-semibold text-primary"
                >
                  <span>Compare capabilities</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right Ruled Engineering Ledger */}
            <div className="divide-y divide-rule border-y border-rule lg:col-span-7">
              {BENEFITS.map((item) => (
                <div
                  key={item.title}
                  className="grid gap-3 py-6 sm:grid-cols-12 sm:items-start sm:gap-4"
                >
                  <div className="sm:col-span-4">
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums font-mono text-xs text-muted">
                        {item.index}
                      </span>
                      <code className="font-mono text-xs text-accent-emerald">{item.pkg}</code>
                    </div>
                    <div className="mt-1.5 text-xs font-medium text-accent-cyan">
                      {isM10Preview ? 'Active in M10 Preview' : item.status}
                    </div>
                  </div>
                  <div className="sm:col-span-8">
                    <h3 className="font-display text-lg font-semibold text-primary">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-secondary">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Signature Interactive YAML -> Policy Contract Binder */}
      <YamlContractBinder />

      {/* Interactive Assessment Lifecycle Ruler */}
      <section className="border-t border-rule bg-paper-2 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
                Execution order, step by step
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary sm:text-base">
                Host probes and grant digest checks run before planning or socket creation. Any
                boundary failure exits immediately.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoCycle((p) => !p)}
                aria-pressed={autoCycle}
                aria-label="Toggle lifecycle animation"
                className="keycap-secondary inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-2 text-xs font-medium text-primary"
              >
                {autoCycle ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-accent-emerald" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-accent-cyan" aria-hidden="true" />
                    <span>Animate</span>
                  </>
                )}
              </button>
              <Link
                to="/architecture"
                className="keycap-secondary inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-xs font-semibold text-primary"
              >
                <span>Open Architecture Explorer</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div
            onMouseEnter={() => setCyclePaused(true)}
            onMouseLeave={() => setCyclePaused(false)}
            onFocus={() => setCyclePaused(true)}
            onBlur={() => setCyclePaused(false)}
          >
            {/* Interactive Horizontal Step Ruler */}
            <div
              role="group"
              aria-label="Assessment lifecycle stages"
              className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-7"
            >
              {LIFECYCLE_STEPS.map((s, idx) => {
                const isSelected = idx === activeStageIdx;
                return (
                  <button
                    key={s.step}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setAutoCycle(false);
                      setActiveStageIdx(idx);
                    }}
                    className={`relative flex flex-col justify-between border p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-accent bg-paper-3 text-primary'
                        : 'border-rule bg-paper text-secondary hover:border-rule-2 hover:text-primary'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="lifecycle-ruler-active"
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-x-0 top-0 h-0.5 bg-accent"
                      />
                    )}
                    <div>
                      <span className="tabular-nums font-mono text-xs font-semibold text-accent-emerald">
                        {s.step}
                      </span>
                      <div className="mt-1.5 font-display text-sm font-semibold text-primary">
                        {s.label}
                      </div>
                    </div>
                    <div className="mt-2.5 text-xs text-muted">
                      {isM10Preview ? 'M10 active stage' : s.state}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Stage Dossier Inspector */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage.step}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.16 }}
                className="cut-panel mt-4 grid gap-6 p-6 md:grid-cols-12"
              >
                <div className="border-b border-rule pb-4 md:col-span-4 md:border-b-0 md:border-r md:pb-0 md:pr-6">
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums font-mono text-xs font-semibold text-accent-emerald">
                      Stage {activeStage.step}
                    </span>
                    <code className="surface-alt rounded px-2 py-0.5 font-mono text-xs text-accent-cyan">
                      {activeStage.pkg}
                    </code>
                  </div>
                  <h3 className="mt-2.5 font-display text-xl font-semibold text-primary">
                    {activeStage.label}
                  </h3>
                  <p className="mt-1.5 text-xs text-secondary">{activeStage.precondition}</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 md:col-span-8">
                  <div className="surface-alt p-4">
                    <div className="text-xs font-semibold text-accent-emerald">Output Artifact</div>
                    <p className="mt-1.5 text-xs leading-relaxed text-primary">
                      {activeStage.emits}
                    </p>
                  </div>
                  <div className="surface-alt border-l-2 border-l-danger p-4">
                    <div className="text-xs font-semibold text-accent-rose">
                      Fail-Closed Trigger
                    </div>
                    <p className="mt-1.5 font-mono text-xs leading-relaxed text-secondary">
                      {activeStage.failClosed}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Interactive Infrastructure Assessment Explorer */}
      <InfrastructureExplorer />

      {/* Candidate Integrations Matrix + Team Workflows */}
      <section className="border-t border-rule bg-paper-2 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left: Candidate Integrations Table */}
            <div className="lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold text-primary sm:text-3xl">
                  Planned external scanners
                </h2>
                <Link
                  to="/integrations"
                  className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-accent-emerald hover:underline"
                >
                  <span>Integrations</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-secondary sm:text-sm">
                None of these scanners run in M1-E-R1 yet. Each candidate tool requires its own
                Linux sandbox profile before integration.
              </p>

              <div className="mt-6 overflow-x-auto border border-rule bg-paper">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-rule bg-paper-3 text-muted">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Candidate Tools</th>
                      <th className="px-4 py-2.5 font-semibold">Domain</th>
                      <th className="px-4 py-2.5 font-semibold">Target Gate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {CANDIDATE_INTEGRATIONS.slice(0, 6).map((item) => (
                      <tr key={item.domain} className="hover:bg-paper-3/60">
                        <td className="px-4 py-3 font-medium text-primary">{item.tools}</td>
                        <td className="px-4 py-3 text-secondary">{item.domain}</td>
                        <td className="tabular-nums px-4 py-3 font-medium text-accent-cyan">
                          {item.status} ({item.milestone})
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right: Operational Team Roles */}
            <div className="lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold text-primary sm:text-3xl">
                  Who uses InfraGuard
                </h2>
                <Link
                  to="/use-cases"
                  className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-accent-emerald hover:underline"
                >
                  <span>Role guides</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-secondary sm:text-sm">
                Teams share one YAML schema across public perimeter baselines, cloud accounts, and
                container hosts.
              </p>

              <div className="mt-6 divide-y divide-rule border-y border-rule">
                {USE_CASES.slice(0, 4).map((uc) => (
                  <div key={uc.role} className="py-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-primary">
                        {uc.role}
                      </h3>
                      <span className="text-xs font-medium text-accent-cyan">{uc.scenario}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-secondary">{uc.benefit}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gated Milestone Track */}
      <section className="border-t border-rule bg-paper-3 py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Milestone gates"
            description="Each milestone adds capabilities only after threat models and negative security tests pass review."
            rightSlot={
              <Link
                to="/roadmap"
                className="keycap-secondary inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2.5 text-xs font-semibold text-primary"
              >
                <span>Full Roadmap and Evidence</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {(isM10Preview ? MILESTONES.slice(4, 8) : MILESTONES.slice(0, 4)).map((m) => (
              <div
                key={m.id}
                className={`cut-panel p-5 ${
                  isM10Preview || m.status === 'accepted'
                    ? 'border-accent/40'
                    : 'border-cloud/45'
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-rule pb-3">
                  <span className="tabular-nums font-mono text-xs font-semibold text-primary">
                    {m.id}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      isM10Preview || m.status === 'accepted'
                        ? 'text-accent-emerald'
                        : 'text-accent-cyan'
                    }`}
                  >
                    {isM10Preview ? 'M10 verified (preview)' : m.statusLabel}
                  </span>
                </div>
                <h3 className="mt-3.5 font-display text-base font-semibold text-primary">
                  {m.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-secondary">{m.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="border-t border-rule bg-paper py-18">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Scope and current limits"
            description="Facts matching the M1-E-R1 codebase and documented constraints."
          />

          <div className="mt-8 divide-y divide-rule border-y border-rule">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left hover:text-primary"
                  >
                    <span className="font-display text-sm font-semibold text-primary sm:text-base">
                      {item.q}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-4 w-4 shrink-0 text-secondary transition-transform motion-reduce:transition-none ${
                        isOpen ? 'rotate-180 text-accent-emerald' : ''
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-4 text-sm leading-relaxed text-secondary">{item.a}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Security & Downloads Masthead */}
      <section className="border-t border-rule bg-paper-3 py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
              Inspect checksums, try the YAML playground, or read the security model
            </h2>
            <p className="mt-2 text-sm text-secondary">
              Download the verified M1-A Linux snapshot or review the M1-E-R1 architecture and
              known limitations.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/security"
              className="keycap-secondary inline-flex items-center gap-2 whitespace-nowrap px-5 py-3 text-sm font-semibold text-primary"
            >
              <ShieldCheck className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
              <span>Security Model</span>
            </Link>
            <Link
              to="/downloads"
              className="keycap-primary inline-flex items-center gap-2 whitespace-nowrap px-6 py-3 text-sm font-semibold"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Downloads and Checksums</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
