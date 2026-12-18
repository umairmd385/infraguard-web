import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, CheckCircle2, Lock, Cpu, FileCheck2, ShieldAlert } from 'lucide-react';
import { CopyButton } from './ui/CopyButton';
import { usePortalMode } from '../context/usePortalMode';

type Mode =
  | 'doctor'
  | 'validate'
  | 'plan'
  | 'version'
  | 'run'
  | 'diff'
  | 'verify'
  | 'env-refusal';
type GateStage = 'b7' | 'b1' | 'core' | 'sink';

const BASE_CLI_TABS: { id: Mode; label: string }[] = [
  { id: 'doctor', label: 'doctor' },
  { id: 'validate', label: 'validate' },
  { id: 'plan', label: 'plan' },
  { id: 'version', label: 'version' },
];

const M10_CLI_TABS: { id: Mode; label: string }[] = [
  { id: 'doctor', label: 'doctor' },
  { id: 'plan', label: 'plan' },
  { id: 'run', label: 'run' },
  { id: 'diff', label: 'diff' },
  { id: 'verify', label: 'verify' },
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
  doctor: {
    cmd: './bin/infraguard doctor',
    exitCode: 0,
    badge: 'KERNEL PROBE',
    activeGates: ['b7', 'core'],
    lines: [
      { text: 'ok   platform: linux/amd64', tone: 'ok' },
      { text: 'ok   openat2 without symlinks: available', tone: 'ok' },
      { text: 'ok   rename without replace: available', tone: 'ok' },
      { text: 'ok   file ownership and mode: available', tone: 'ok' },
      { text: 'external dependencies: none declared, none executed', tone: 'muted' },
      { text: 'scope: probes ran in a temporary directory only', tone: 'muted' },
      {
        text: 'not qualified by doctor: external scanner sandbox (M3-S)',
        tone: 'warn',
      },
    ],
  },
  validate: {
    cmd: './bin/infraguard validate --config "$HOME/infraguard-config/example.yaml"',
    exitCode: 0,
    badge: 'STRICT SCHEMA',
    activeGates: ['b7', 'b1', 'core', 'sink'],
    lines: [
      {
        text: 'configuration valid: activity=baseline network=public domains=1 cidrs=0 modules=dns,email,tls,http',
        tone: 'ok',
      },
      {
        text: 'authorization: no grant required; permission rests on your declared scope',
        tone: 'accent',
      },
      {
        text: 'Not verified: domain control, destination addresses, resolver, reachability.',
        tone: 'muted',
      },
      { text: 'No assessment was performed; this build cannot perform one.', tone: 'warn' },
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
      { text: 'target domain example.com', tone: 'ok' },
      { text: 'limit concurrency=2 max_targets=100 tcp_per_second=2 http_per_second=2', tone: 'muted' },
      { text: 'policy fail_on=high min_confidence=medium min_conclusive_ratio=0.8', tone: 'muted' },
    ],
  },
  version: {
    cmd: './bin/infraguard version',
    exitCode: 0,
    badge: 'BUILD INFO',
    activeGates: ['b7', 'core'],
    lines: [
      {
        text: 'infraguard dev revision=8c355c4a017f9eaed5a88dd887df4efee11725f6 go1.27.4 linux/amd64',
        tone: 'accent',
      },
      { text: 'binary imports: no net, no crypto/tls, no os/exec', tone: 'ok' },
      {
        text: 'sha256: c66b3701d208560bfa29b304764872fae7b860253997c6a8a735d00739c4620b',
        tone: 'muted',
      },
    ],
  },
  run: {
    cmd: './bin/infraguard run --config "$HOME/infraguard-config/prod.yaml"',
    exitCode: 0,
    badge: 'M10 NETGUARD + SANDBOX',
    activeGates: ['b7', 'b1', 'core', 'sink'],
    lines: [
      { text: 'authz.Watch active: grant GR-2026-019 verified (SHA-256 matched)', tone: 'ok' },
      { text: 'netguard: pinned dns=192.0.2.14, blocked IMDS=8, budget=2req/s', tone: 'accent' },
      { text: 'sandbox(M3-S): dnsx + tlsx isolated via seccomp + read-only rootfs', tone: 'ok' },
      { text: 'modules(M7-M9): aws-iam(ro) k8s-rbac(ro) docker-cis -> conclusive=0.97', tone: 'ok' },
      { text: 'audit(M1-E): sealed 418 hash-chained events -> root 9f4e...d12a', tone: 'muted' },
    ],
  },
  diff: {
    cmd: './bin/infraguard diff --from run-1042 --to run-1043',
    exitCode: 5,
    badge: 'M6 STATE DIFF',
    activeGates: ['b7', 'core', 'sink'],
    lines: [
      { text: 'delta: +1 Kubernetes violation (ingress-proxy hostNetwork: true)', tone: 'err' },
      { text: 'delta: -1 TLS weakness (api.example.com upgraded to TLS 1.3 ALPN)', tone: 'ok' },
      { text: 'preserved incomplete(S20): legacy.example.com DNSSEC probe timed out', tone: 'warn' },
      { text: 'conclusive ratio: 0.97 >= 0.80, policy threshold exit=5', tone: 'accent' },
    ],
  },
  verify: {
    cmd: './bin/infraguard verify --bundle infraguard-v1.0.0.tar.gz.sig --sbom spdx.json',
    exitCode: 0,
    badge: 'M10 COSIGN + SBOM',
    activeGates: ['b7', 'b1', 'core', 'sink'],
    lines: [
      { text: 'cosign: keyless OIDC workflow signature verified intact', tone: 'ok' },
      { text: 'sbom: SPDX 2.3 digest matched 3 direct deps + zero banned imports', tone: 'ok' },
      { text: 'audit ledger anchor: external timestamp proof verified', tone: 'accent' },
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
  const { isM10Preview } = usePortalMode();
  const [selectedMode, setSelectedMode] = useState<Mode>('doctor');
  const tabs = isM10Preview ? M10_CLI_TABS : BASE_CLI_TABS;
  const mode: Mode =
    !isM10Preview && (selectedMode === 'run' || selectedMode === 'diff' || selectedMode === 'verify')
      ? 'doctor'
      : selectedMode;
  const active = TERMINAL_MODES[mode];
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
      label: isM10Preview ? '01 Host + Net' : '01 Env Scrub',
      sub: active.isRefusal ? 'B7 HALTED' : isM10Preview ? 'seccomp' : 'kernel 5.6+',
    },
    {
      id: 'b1',
      x: 152,
      label: isM10Preview ? '02 Grant Lease' : '02 SafeDir Walk',
      sub: isM10Preview ? 'SHA-256' : 'openat2',
    },
    {
      id: 'core',
      x: 284,
      label: isM10Preview ? '03 Exec Engine' : '03 Authz FSM',
      sub: active.isRefusal ? 'blocked' : isM10Preview ? 'pinned' : '0 net calls',
    },
    {
      id: 'sink',
      x: 416,
      label: isM10Preview ? '04 Hash Ledger' : '04 Safe Sink',
      sub: isM10Preview ? 'diff + WAL' : 'redact + cap',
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
            <span>{active.badge}</span>
          </div>

          <div
            className={`tabular-nums absolute right-4 top-2.5 flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-xs ${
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
            <span>EXIT {active.exitCode}</span>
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
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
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
            <span className="text-xs font-medium text-terminal-muted">
              {isM10Preview ? 'M10 CLI (Preview)' : 'Implemented CLI'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <div
              role="tablist"
              aria-label="CLI command preview"
              className="flex items-center gap-1 rounded border border-rule-code bg-terminal-canvas p-0.5"
            >
              {tabs.map((tab) => {
                const isSelected = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedMode(tab.id)}
                    className={`relative z-10 whitespace-nowrap rounded px-2 py-1 font-mono text-xs transition-colors ${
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
              onClick={() => setSelectedMode('env-refusal')}
              aria-pressed={mode === 'env-refusal'}
              className={`whitespace-nowrap rounded border px-2 py-1 text-xs font-medium transition-colors ${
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
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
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
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.025, duration: 0.18 }}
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
              <span>{isM10Preview ? 'Containment' : 'Syscall Lock'}</span>
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-terminal-ink">
              {isM10Preview ? 'seccomp + openat2' : 'openat2'}
            </div>
          </div>
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-xs text-terminal-muted">
              <FileCheck2 className="h-3 w-3 text-terminal-cloud" aria-hidden="true" />
              <span>{isM10Preview ? 'Provenance' : 'Fuzz Tested'}</span>
            </div>
            <div className="tabular-nums mt-0.5 font-mono text-xs font-semibold text-terminal-ink">
              {isM10Preview ? 'Signed + SBOM' : '26.8M+ runs'}
            </div>
          </div>
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-xs text-terminal-muted">
              <CheckCircle2 className="h-3 w-3 text-terminal-accent" aria-hidden="true" />
              <span>{isM10Preview ? 'NetGuard Policy' : 'Traffic Today'}</span>
            </div>
            <div className="tabular-nums mt-0.5 font-mono text-xs font-semibold text-terminal-ink">
              {isM10Preview ? 'Pinned + Rated' : 'Zero Network'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
