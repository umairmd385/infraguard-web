import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Terminal, CheckCircle2, Lock, Cpu, FileCheck2, ShieldAlert } from 'lucide-react';
import { CopyButton } from './ui/CopyButton';
import { usePortalMode } from '../context/usePortalMode';

type Mode =
  | 'audit'
  | 'plan'
  | 'correlate'
  | 'diff'
  | 'anchor'
  | 'doctor'
  | 'env-refusal';
type GateStage = 'b7' | 'b1' | 'core' | 'sink';

const CLI_TABS: { id: Mode; label: string }[] = [
  { id: 'audit', label: 'audit' },
  { id: 'plan', label: 'plan' },
  { id: 'correlate', label: 'correlate' },
  { id: 'diff', label: 'diff' },
  { id: 'anchor', label: 'anchor' },
  { id: 'doctor', label: 'doctor' },
];

const TERMINAL_MODES: Record<
  Mode,
  {
    cmd: string;
    exitCode: number;
    badge: string;
    isRefusal?: boolean;
    activeGates: GateStage[];
    lines: { text: string; tone: 'ok' | 'muted' | 'accent' | 'warn' | 'err' }[];
  }
> = {
  audit: {
    cmd: './bin/infraguard audit --config "$HOME/infraguard-config/prod.yaml"',
    exitCode: 0,
    badge: 'M10 NETGUARD + SANDBOX',
    activeGates: ['b7', 'b1', 'core', 'sink'],
    lines: [
      { text: 'authz.Watch active: grant GR-2026-019 verified (SHA-256 matched)', tone: 'ok' },
      { text: 'netguard: pinned dns=192.0.2.14, IMDS blocked, budget=2req/s', tone: 'accent' },
      { text: 'modules: dns,email,tls,http + cloud/k8s JSON snapshot complete=0.97', tone: 'ok' },
      { text: 'ext4 store: sealed 418 hash-chained events in audit.jsonl + report.json', tone: 'muted' },
    ],
  },
  plan: {
    cmd: './bin/infraguard plan --config "$HOME/infraguard-config/example.yaml"',
    exitCode: 0,
    badge: 'OFFLINE PLAN',
    activeGates: ['b7', 'b1', 'core', 'sink'],
    lines: [
      { text: 'PLAN ONLY: nothing was contacted and no name was resolved', tone: 'accent' },
      { text: 'project example-audit environment production', tone: 'muted' },
      { text: 'run activity=baseline network=public modules=dns,email,tls,http', tone: 'ok' },
      { text: 'target domain example.com · limits concurrency=2 tcp=2/s http=2/s', tone: 'ok' },
      { text: 'policy fail_on=high min_confidence=medium min_conclusive_ratio=0.80', tone: 'muted' },
    ],
  },
  correlate: {
    cmd: './bin/infraguard correlate --reports aws/report.json,k8s/report.json,host/report.json',
    exitCode: 0,
    badge: 'ATTACK-PATH CHOKEPOINTS',
    activeGates: ['b7', 'b1', 'core', 'sink'],
    lines: [
      { text: 'chains: 2 multi-hop paths linked across edge, IAM, and EKS workloads', tone: 'accent' },
      { text: 'chokepoint #1: remove PassRole + enable IMDSv2 breaks both critical paths', tone: 'ok' },
      { text: 'ai-surface: flagged exposed vector/inference port 6333 on node-pool-b', tone: 'warn' },
      { text: 'sanitized: 1 untrusted prompt-injection string quarantined in findings', tone: 'muted' },
    ],
  },
  diff: {
    cmd: './bin/infraguard diff --previous old/report.json --current new/report.json',
    exitCode: 5,
    badge: 'CONSERVATIVE DIFF',
    activeGates: ['b7', 'core', 'sink'],
    lines: [
      { text: 'delta: +1 Kubernetes violation (ingress-proxy hostNetwork: true)', tone: 'err' },
      { text: 'delta: -1 TLS weakness (api.example.com upgraded to TLS 1.3 ALPN)', tone: 'ok' },
      { text: 'preserved incomplete(S20): legacy.example.com DNSSEC probe timed out', tone: 'warn' },
      { text: 'conclusive ratio: 0.97 >= 0.80 · policy threshold hit exit=5', tone: 'accent' },
    ],
  },
  anchor: {
    cmd: './bin/infraguard anchor --dir ./reports --run 0123456789abcdef0123456789abcdef --verify run-anchor.json',
    exitCode: 0,
    badge: 'OFF-HOST IG-ANCHOR-1',
    activeGates: ['b7', 'b1', 'core', 'sink'],
    lines: [
      { text: 'ledger: audit.jsonl hash chain 001..418 matches report.json SHA-256', tone: 'ok' },
      { text: 'receipt: off-host ig-anchor-1 digest proof verified intact', tone: 'accent' },
      { text: 'sbom: CycloneDX 1.5 license check available offline via `infraguard sbom`', tone: 'muted' },
    ],
  },
  doctor: {
    cmd: './bin/infraguard doctor',
    exitCode: 0,
    badge: 'KERNEL & MANIFEST PROBE',
    activeGates: ['b7', 'core'],
    lines: [
      { text: 'ok   platform: linux/amd64 · kernel openat2 + renameat2 available', tone: 'ok' },
      { text: 'ok   ext4 safe store & trusted directory semantics ready', tone: 'ok' },
      {
        text: 'manifest: internal/sandbox/manifest.json has 0 pinned external binaries (default)',
        tone: 'warn',
      },
      {
        text: 'scope: temporary directory probes only; no unverified binary was executed',
        tone: 'muted',
      },
    ],
  },
  'env-refusal': {
    cmd: 'SSL_CERT_FILE=/tmp/rogue-ca.pem ./bin/infraguard doctor',
    exitCode: 6,
    badge: 'B7 REFUSAL EXAMPLE',
    isRefusal: true,
    activeGates: ['b7'],
    lines: [
      {
        text: 'refusing to start: environment variable SSL_CERT_FILE must not be set',
        tone: 'err',
      },
      {
        text: 'boundary B7 aborted before filesystem probe or config open',
        tone: 'warn',
      },
      {
        text: 'redaction guarantee: hostile env value omitted from stderr',
        tone: 'muted',
      },
    ],
  },
};

export function HeroGraphic() {
  const shouldReduceMotion = useReducedMotion();
  const { isM10Preview } = usePortalMode();
  const [mode, setMode] = useState<Mode>('audit');
  const active = TERMINAL_MODES[mode];
  const displayBadge =
    mode === 'audit' && !isM10Preview ? 'NETGUARD + SANDBOX' : active.badge;
  const gateOpen = (g: GateStage) => active.activeGates.includes(g);
  const busStroke = active.isRefusal
    ? 'var(--color-terminal-danger)'
    : isM10Preview
      ? 'var(--color-terminal-cloud)'
      : 'var(--color-terminal-accent)';

  const stages: { id: GateStage; x: number; label: string; sub: string }[] = [
    {
      id: 'b7',
      x: 20,
      label: '01 Host + Env',
      sub: active.isRefusal ? 'B7 HALTED' : 'openat2',
    },
    {
      id: 'b1',
      x: 152,
      label: '02 Authz Lease',
      sub: 'SHA-256',
    },
    {
      id: 'core',
      x: 284,
      label: '03 NetGuard',
      sub: active.isRefusal ? 'blocked' : 'DNS pinned',
    },
    {
      id: 'sink',
      x: 416,
      label: '04 ext4 Ledger',
      sub: 'audit.jsonl',
    },
  ];

  return (
    <div className="relative h-full w-full">
      <div className="code-surface cut-panel relative flex h-full flex-col justify-between overflow-hidden">
        {/* Deterministic Boundary Execution Trace */}
        <div className="relative border-b border-rule-code bg-code px-4 pb-3 pt-10">
          <div
            className={`absolute left-4 top-2.5 flex items-center gap-2 rounded border px-2 py-0.5 font-mono text-xs ${
              active.isRefusal
                ? 'border-danger/45 bg-danger/15 text-terminal-danger'
                : 'border-accent/35 bg-accent/10 text-terminal-accent'
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${active.isRefusal ? 'bg-danger' : 'bg-accent'}`}
            />
            <span>{displayBadge}</span>
          </div>

          <div
            className={`tabular-nums absolute right-4 top-2.5 flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-semibold ${
              active.exitCode === 0
                ? 'border-accent/35 bg-accent/10 text-terminal-accent'
                : 'border-danger/45 bg-danger/15 text-terminal-danger'
            }`}
          >
            {active.isRefusal ? (
              <ShieldAlert className="h-3 w-3 text-terminal-danger" aria-hidden="true" />
            ) : (
              <Lock className="h-3 w-3 text-terminal-accent" aria-hidden="true" />
            )}
            <span>
              EXIT <code className="font-mono">{active.exitCode}</code>
            </span>
          </div>

          <svg
            viewBox="0 0 548 86"
            className="h-24 w-full"
            aria-label="InfraGuard sequential boundary execution pipeline"
          >
            {/* Base Bus Rail */}
            <line
              x1="76"
              y1="43"
              x2="472"
              y2="43"
              stroke="var(--color-rule-code)"
              strokeWidth="1.5"
            />
            {/* Animated Signal Trace */}
            <motion.line
              key={mode}
              x1="76"
              y1="43"
              x2={active.isRefusal ? 128 : gateOpen('sink') ? 472 : 340}
              y2="43"
              stroke={busStroke}
              strokeWidth="2"
              initial={shouldReduceMotion ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.42, ease: [0.16, 1, 0.3, 1] }
              }
            />
            {active.isRefusal && (
              <line
                x1="138"
                y1="33"
                x2="138"
                y2="53"
                stroke="var(--color-terminal-danger)"
                strokeWidth="2.5"
              />
            )}

            {stages.map((st) => {
              const isStageActive = gateOpen(st.id);
              const isStageError = active.isRefusal && st.id === 'b7';
              return (
                <g key={st.id} transform={`translate(${st.x}, 14)`} opacity={isStageActive ? 1 : 0.36}>
                  <rect
                    width="112"
                    height="56"
                    rx="4"
                    fill="var(--color-terminal-surface)"
                    stroke={
                      isStageError
                        ? 'var(--color-terminal-danger)'
                        : isStageActive
                          ? busStroke
                          : 'var(--color-rule-code)'
                    }
                    strokeWidth={isStageActive ? 1.5 : 1}
                  />
                  <text
                    x="56"
                    y="23"
                    textAnchor="middle"
                    fill="var(--color-terminal-ink)"
                    fontSize="10.5"
                    fontFamily="var(--font-body)"
                    fontWeight="500"
                  >
                    {st.label}
                  </text>
                  <text
                    x="56"
                    y="41"
                    textAnchor="middle"
                    fill={
                      isStageError
                        ? 'var(--color-terminal-danger)'
                        : isStageActive
                          ? busStroke
                          : 'var(--color-terminal-muted)'
                    }
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                  >
                    {st.sub}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Mode Switcher Bar */}
        <div className="code-header flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5 text-terminal-accent" aria-hidden="true" />
            <span className="text-xs font-medium text-terminal-muted">Complete CLI</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <div
              role="tablist"
              aria-label="CLI command preview"
              className="flex flex-wrap items-center gap-1 rounded border border-rule-code bg-terminal-canvas p-0.5"
            >
              {CLI_TABS.map((tab) => {
                const isSelected = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setMode(tab.id)}
                    className={`relative z-10 whitespace-nowrap rounded px-2 py-1 font-mono text-xs transition-[transform,color] duration-150 ease-out active:scale-[0.97] ${
                      isSelected
                        ? 'font-semibold text-terminal-accent'
                        : 'text-terminal-muted hover:text-terminal-ink'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="hero-cli-tab-pill"
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 -z-10 rounded border border-accent/45 bg-accent/15"
                      />
                    )}
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setMode('env-refusal')}
              aria-pressed={mode === 'env-refusal'}
              className={`whitespace-nowrap rounded border px-2 py-1 text-xs font-medium transition-[transform,border-color,background-color] duration-150 ease-out active:scale-[0.97] ${
                mode === 'env-refusal'
                  ? 'border-danger/50 bg-danger/20 font-semibold text-terminal-danger'
                  : 'border-rule-code bg-terminal-canvas text-terminal-danger hover:border-danger/45'
              }`}
              title="Failure scenario demonstration (not a CLI subcommand)"
            >
              Refusal example
            </button>
            <CopyButton text={active.cmd} label="Copy" />
          </div>
        </div>

        {/* Terminal Body */}
        <div className="min-h-[196px] bg-code p-4 font-mono text-xs leading-relaxed">
          <div className="mb-3 flex items-center gap-2 text-terminal-ink">
            <span className="select-none text-terminal-accent">$</span>
            <span className="break-all">{active.cmd}</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.16, ease: [0.16, 1, 0.3, 1] }
              }
              className="space-y-1.5"
            >
              {active.lines.map((line, idx) => {
                const color =
                  line.tone === 'ok'
                    ? 'text-terminal-accent'
                    : line.tone === 'accent'
                      ? 'text-terminal-cloud'
                      : line.tone === 'warn'
                        ? 'text-terminal-warn'
                        : line.tone === 'err'
                          ? 'text-terminal-danger'
                          : 'text-terminal-muted';
                const isLast = idx === active.lines.length - 1;
                return (
                  <motion.div
                    key={line.text}
                    initial={shouldReduceMotion ? false : { opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={
                      shouldReduceMotion ? { duration: 0 } : { delay: idx * 0.04, duration: 0.18 }
                    }
                    className={color}
                  >
                    {line.text}
                    {isLast && <span className="cli-caret" aria-hidden="true" />}
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mini Spec Strip */}
        <div className="grid grid-cols-3 divide-x divide-rule-code border-t border-rule-code bg-code-footer text-center">
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-xs text-terminal-muted">
              <Cpu className="h-3 w-3 text-terminal-accent" aria-hidden="true" />
              <span>Containment</span>
            </div>
            <div className="mt-0.5 text-xs font-semibold text-terminal-ink">
              <code>openat2</code> + NetNS
            </div>
          </div>
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-xs text-terminal-muted">
              <FileCheck2 className="h-3 w-3 text-terminal-cloud" aria-hidden="true" />
              <span>Supply Chain</span>
            </div>
            <div className="mt-0.5 text-xs font-semibold text-terminal-ink">
              CycloneDX 1.5
            </div>
          </div>
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-xs text-terminal-muted">
              <CheckCircle2 className="h-3 w-3 text-terminal-accent" aria-hidden="true" />
              <span>Audit Proof</span>
            </div>
            <div className="mt-0.5 text-xs font-semibold text-terminal-ink">
              <code>ig-anchor-1</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
