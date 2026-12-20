import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  FileCode2,
  GitBranch,
  Layers,
  Lock,
  Waypoints,
} from 'lucide-react';

interface PillarSpec {
  id: string;
  num: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
  secondaryLabel: string;
  secondaryTo: string;
  outcomes: { label: string; text: string }[];
  panelHeader: string;
  panelBadge: string;
  command: string;
  rows: { key: string; val: string; tone: 'accent' | 'cloud' | 'warn' | 'muted' }[];
  footerNote: string;
}

const PILLARS: PillarSpec[] = [
  {
    id: 'authz',
    num: '01/',
    eyebrow: 'AUTHORIZATION & PLAN COMPILER',
    title: 'Verify grants and compile plans before touching any target.',
    subtitle: 'Strict YAML v1 schemas paired with cryptographic grant leases.',
    description:
      'Every run parses single-document YAML without type coercion, verifies domain ownership or signed grant digests, and emits a dry-run ExecutionPlan before sockets open.',
    ctaLabel: 'Open YAML Playground',
    ctaTo: '/playground',
    secondaryLabel: 'Read CLI Docs',
    secondaryTo: '/docs',
    outcomes: [
      { label: 'Scope Gate', text: 'Rejects unknown keys, anchors, URLs, and IMDS hosts at Exit 2.' },
      { label: 'Lease Match', text: 'Validates grant expiry, activity tier, and DNS TXT proof before dial.' },
      { label: 'Precedence', text: 'Deterministic exit codes 0 through 6 isolate host vs. authz vs. target faults.' },
    ],
    panelHeader: 'internal/authz + internal/planner',
    panelBadge: 'ZERO EGRESS IN PLAN',
    command: '$ ./bin/infraguard plan --config ./prod-scope.yaml',
    rows: [
      { key: 'schema.version', val: '1 · strict no-coercion pass', tone: 'accent' },
      { key: 'grant.id', val: 'GR-2026-019 (sha256 verified, ttl 4h)', tone: 'accent' },
      { key: 'dns.txt_proof', val: '_infraguard.example.com token matched', tone: 'cloud' },
      { key: 'modules.resolved', val: '[dns, email, tls, http, aws-iam]', tone: 'muted' },
      { key: 'network.requests', val: '0 packets transmitted in plan mode', tone: 'accent' },
    ],
    footerNote: 'Refusals log structured decision records before returning Exit 2 or Exit 3.',
  },
  {
    id: 'containment',
    num: '02/',
    eyebrow: 'CONTAINED EGRESS & SANDBOX',
    title: 'Pin every connection and isolate external scanner binaries.',
    subtitle: 'NetGuard egress control paired with Linux 5.6+ openat2 and NetNS.',
    description:
      'Native HTTP/TLS/DNS checks dial only validated, non-reserved IPs via NetGuard. External adapters stay disabled until SHA-256 hashes match the verified binary manifest.',
    ctaLabel: 'Inspect Architecture',
    ctaTo: '/architecture',
    secondaryLabel: 'View Integrations',
    secondaryTo: '/integrations',
    outcomes: [
      { label: 'DNS Pinning', text: 'Blocks DNS rebinding, CGNAT, loopback, and cloud metadata IPs.' },
      { label: 'Hash Manifest', text: 'Verified SHA-256 records gate nmap, subfinder, amass, and gitleaks.' },
      { label: 'Host Hardening', text: 'Descriptor-held openat2 walks block symlink races and hostile TLS env vars.' },
    ],
    panelHeader: 'internal/netguard + internal/sandbox',
    panelBadge: 'R1–R3 CONTAINMENT',
    command: '$ ./bin/infraguard audit --config ./prod-scope.yaml',
    rows: [
      { key: 'netguard.pin', val: '192.0.2.14:443 pinned · 169.254.0.0/16 denied', tone: 'accent' },
      { key: 'rate.budget', val: 'cross-process lock active · 2 req/s ceiling', tone: 'cloud' },
      { key: 'sandbox.manifest', val: 'internal/sandbox/manifest.json digest enforced', tone: 'warn' },
      { key: 'netns.proxy', val: 'loopback HTTP CONNECT relay in CLONE_NEWNET', tone: 'cloud' },
      { key: 'filesystem.openat2', val: 'RESOLVE_NO_SYMLINKS · nlink == 1 verified', tone: 'accent' },
    ],
    footerNote: 'Host environment checks block GODEBUG, SSL_CERT_FILE, or missing Linux 5.6+ syscalls.',
  },
  {
    id: 'correlate',
    num: '03/',
    eyebrow: 'MULTI-LAYER ATTACK CORRELATION',
    title: 'Connect edge exposure, repo leaks, AWS IAM, and K8s snapshots.',
    subtitle: 'See which single prerequisite breaks an entire downstream chain.',
    description:
      'Analyze offline AWS and Kubernetes JSON snapshots alongside edge and repo findings to compute blast radius, identify shared chokepoints, and order remediations safely.',
    ctaLabel: 'Explore Attack Paths',
    ctaTo: '/#attack-path',
    secondaryLabel: 'Team Use Cases',
    secondaryTo: '/use-cases',
    outcomes: [
      { label: 'Offline Cloud', text: 'Audits exported IAM, S3, KMS, EC2, and RBAC JSON without cloud credentials.' },
      { label: 'AI & LLM Guard', text: 'Maps exposed AI endpoints and prompt/SSRF surfaces to internal role escalation.' },
      { label: 'Fix Sequencing', text: 'Orders prerequisite fixes (TLS -> HSTS, SPF -> DMARC) to avoid outages.' },
    ],
    panelHeader: 'internal/correlate + cloud + k8s',
    panelBadge: 'OFFLINE SNAPSHOTS',
    command: '$ ./bin/infraguard correlate --report ./out/report.json',
    rows: [
      { key: 'chain.01', val: 'Edge SSRF -> IMDS/Token -> iam:PassRole -> s3://prod', tone: 'warn' },
      { key: 'chokepoint', val: 'Enforce IMDSv2 + Deny Wildcard PassRole (-3 hops)', tone: 'accent' },
      { key: 'k8s.rbac', val: 'hostPath + cluster-admin binding flagged in snapshot', tone: 'warn' },
      { key: 'freshness.gate', val: 'exported_at age 42m <= 24h policy window', tone: 'cloud' },
      { key: 'diff.policy', val: 'completeness=0.97 · conservative mode active', tone: 'accent' },
    ],
    footerNote: 'Missing snapshot inputs degrade explicitly to SKIPPED connector_unavailable.',
  },
  {
    id: 'evidence',
    num: '04/',
    eyebrow: 'TAMPER-EVIDENT AUDIT & SUPPLY CHAIN',
    title: 'Seal every event with hash chains, SBOMs, and off-host anchors.',
    subtitle: 'Auditable evidence artifacts ready for review and CI diff gates.',
    description:
      'Writes durable audit ledgers via fsync/renameat2, outputs CycloneDX 1.5 SBOMs, detects posture drift with conservative diffs, and verifies off-host anchor bundles.',
    ctaLabel: 'Check Downloads & SBOM',
    ctaTo: '/downloads',
    secondaryLabel: 'Pre-v1.0 Gates',
    secondaryTo: '/roadmap',
    outcomes: [
      { label: 'ext4 Ledger', text: 'Monotonic sequence IDs + SHA-256 hash chain sealed in audit.jsonl.' },
      { label: 'SBOM & Signing', text: 'infraguard sbom emits CycloneDX 1.5; Ed25519 manifest signatures verified.' },
      { label: 'Off-Host Proof', text: 'ig-anchor-1 verifies bundle hashes against external anchor receipts.' },
    ],
    panelHeader: 'internal/audit + internal/sbom + anchor',
    panelBadge: 'IG-ANCHOR-1 VERIFIED',
    command: '$ ./bin/infraguard anchor --dir ./out && ./bin/infraguard sbom',
    rows: [
      { key: 'audit.jsonl', val: '418 events sealed · zero broken prev_hash links', tone: 'accent' },
      { key: 'diff.baseline', val: '0 new high · 2 fixed verified (completeness 1.00)', tone: 'accent' },
      { key: 'sbom.format', val: 'CycloneDX 1.5 · Go 1.27.4 module inventory', tone: 'cloud' },
      { key: 'anchor.bundle', val: 'ig-anchor-1 receipt matches report.json digest', tone: 'accent' },
      { key: 'release.gate', val: 'Open pre-v1.0: O-4 external review & power-loss bench', tone: 'warn' },
    ],
    footerNote: 'Hardware power-loss testing and independent review (O-4) remain tracked on /roadmap.',
  },
];

const PILLAR_ICONS = [Lock, Layers, Waypoints, GitBranch] as const;

export function PlatformPillarsBand() {
  const [activeIdx, setActiveIdx] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const active = PILLARS[activeIdx] ?? PILLARS[0];

  return (
    <section
      aria-labelledby="platform-pillars-heading"
      className="border-t border-rule bg-paper py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Intro Header */}
        <div className="max-w-3xl">
          <h2
            id="platform-pillars-heading"
            className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl"
          >
            Four stages from strict YAML scope to anchored proof.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-secondary sm:text-base">
            Explore how InfraGuard separates authorization, network containment, correlation, and
            evidence integrity inside one Apache-2.0 Go binary.
          </p>
        </div>

        {/* Numbered 01/ - 04/ Pillar Strip Tabs */}
        <div
          role="tablist"
          aria-label="Platform control plane stages"
          className="mt-8 grid grid-cols-2 divide-y divide-rule border border-rule bg-paper-2 md:grid-cols-4 md:divide-x md:divide-y-0"
        >
          {PILLARS.map((pillar, idx) => {
            const selected = idx === activeIdx;
            const Icon = PILLAR_ICONS[idx] ?? FileCode2;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveIdx(idx)}
                className={`relative flex flex-col items-start gap-1.5 px-4 py-3.5 text-left transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97] ${
                  selected
                    ? 'bg-paper-3 text-primary'
                    : 'text-secondary hover:bg-paper-3/60 hover:text-primary'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="platform-pillar-indicator"
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-0 top-0 h-0.5 bg-accent"
                  />
                )}
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className={`font-mono text-xs font-bold ${
                      selected ? 'text-accent-emerald' : 'text-muted'
                    }`}
                  >
                    {pillar.num}
                  </span>
                  <Icon
                    className={`h-3.5 w-3.5 ${selected ? 'text-accent-emerald' : 'text-muted'}`}
                    aria-hidden="true"
                  />
                </div>
                <span className="font-display text-xs font-semibold">
                  {pillar.eyebrow}
                </span>
              </button>
            );
          })}
        </div>

        {/* 38/62 Split Body (KongHQ Section 5 Rhythm) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            role="tabpanel"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 grid items-stretch gap-6 lg:grid-cols-12"
          >
            {/* Left 38% (5 cols): Editorial Copy + Dual CTAs + 3 Uniform Outcome Rows */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="font-mono text-xs font-semibold text-accent-cyan">
                  {active.num} {active.eyebrow}
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
                  {active.title}
                </h3>
                <p className="mt-2 text-sm font-medium text-primary">{active.subtitle}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-secondary">
                  {active.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to={active.ctaTo}
                    className="keycap-primary inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap px-4 py-2 text-xs font-semibold sm:text-sm"
                  >
                    <span>{active.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to={active.secondaryTo}
                    className="keycap-secondary inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap px-4 py-2 text-xs font-semibold text-primary sm:text-sm"
                  >
                    <span>{active.secondaryLabel}</span>
                  </Link>
                </div>
              </div>

              {/* 3 Uniform Outcome Micro-Cards (Gate / Containment / Evidence) */}
              <div className="mt-7 divide-y divide-rule border border-rule bg-paper-2">
                {active.outcomes.map((row) => (
                  <div key={row.label} className="flex items-start gap-3 px-4 py-3 text-xs">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-emerald"
                      aria-hidden="true"
                    />
                    <p className="leading-relaxed text-secondary">
                      <strong className="font-semibold text-primary">{row.label}:</strong>{' '}
                      {row.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 62% (7 cols): High-Contrast Runtime Output Canvas */}
            <div className="code-surface corner-ticks flex flex-col justify-between rounded-lg lg:col-span-7">
              <div className="code-header flex flex-wrap items-center justify-between gap-2 rounded-t-lg px-4 py-3 font-mono text-xs">
                <span style={{ color: 'var(--color-terminal-ink)' }}>{active.panelHeader}</span>
                <span
                  className="rounded border px-2 py-0.5 text-[0.7rem] font-semibold"
                  style={{
                    borderColor: 'var(--color-rule-code)',
                    color: 'var(--color-terminal-accent)',
                  }}
                >
                  {active.panelBadge}
                </span>
              </div>

              <div className="flex-1 p-5 sm:p-6">
                <div
                  className="overflow-x-auto rounded border px-3.5 py-2.5 font-mono text-xs"
                  style={{
                    borderColor: 'var(--color-rule-code)',
                    backgroundColor: 'var(--color-code-header)',
                    color: 'var(--color-terminal-accent)',
                  }}
                >
                  {active.command}
                </div>

                <div className="mt-5 divide-y font-mono text-xs" style={{ borderColor: 'var(--color-rule-code)' }}>
                  {active.rows.map((item) => {
                    const colorVar =
                      item.tone === 'accent'
                        ? 'var(--color-terminal-accent)'
                        : item.tone === 'warn'
                          ? 'var(--color-terminal-warn)'
                          : item.tone === 'cloud'
                            ? 'var(--color-terminal-cloud)'
                            : 'var(--color-terminal-muted)';
                    return (
                      <div
                        key={item.key}
                        className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center sm:gap-4"
                        style={{ borderColor: 'var(--color-rule-code)' }}
                      >
                        <span style={{ color: 'var(--color-terminal-muted)' }}>{item.key}</span>
                        <span className="font-semibold sm:text-right" style={{ color: colorVar }}>
                          {item.val}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="code-footer rounded-b-lg px-5 py-3 font-mono text-xs">
                {active.footerNote}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
