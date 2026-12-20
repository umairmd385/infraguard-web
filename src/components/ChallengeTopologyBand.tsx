import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileWarning,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';

type TopologyMode = 'without' | 'with';

const TRANSITION_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface TopologyNode {
  id: string;
  label: string;
  detail: string;
}

const WITHOUT_NODES: TopologyNode[] = [
  { id: 'script', label: 'Ad-hoc Scanner Script', detail: 'No grant digest or TXT check' },
  { id: 'unpinned', label: 'Mutable DNS & Redirects', detail: 'TOCTOU / DNS rebinding open' },
  { id: 'imds', label: '169.254.169.254 IMDS', detail: 'SSRF path reaches link-local' },
  { id: 'report', label: 'Partial Timeout -> Pass', detail: 'Aborted checks misread as safe' },
];

const WITH_NODES: TopologyNode[] = [
  { id: 'scope', label: 'Strict YAML + Grant Lease', detail: 'SHA-256 verified before dial' },
  { id: 'netguard', label: 'NetGuard Pinned Egress', detail: 'DNS pinned, IMDS/loopback denied' },
  { id: 'sandbox', label: 'openat2 + NetNS Adapter', detail: 'Digest-verified binaries only' },
  { id: 'ledger', label: 'ext4 Chain + diff Gate', detail: 'Incomplete probes block false pass' },
];

const OUTCOME_COLUMNS = [
  {
    icon: Terminal,
    title: 'Dry-run before network dial',
    body: 'Inspect exact allowed modules, resolved grants, and refusals with zero network packets via infraguard plan.',
  },
  {
    icon: Lock,
    title: 'Fail closed at kernel & DNS boundaries',
    body: 'openat2 descriptor walks, NetGuard IP denylists, and hash-pinned subprocess manifests stop accidental lateral blast radius.',
  },
  {
    icon: ShieldCheck,
    title: 'Conservative diff & provable trail',
    body: 'Every finding links to evidence and preserves completeness ratios so aborted probes never masquerade as resolved.',
  },
] as const;

export function ChallengeTopologyBand() {
  const [mode, setMode] = useState<TopologyMode>('with');
  const shouldReduceMotion = useReducedMotion();
  const isWith = mode === 'with';
  const nodes = isWith ? WITH_NODES : WITHOUT_NODES;

  return (
    <section
      aria-labelledby="challenge-topology-heading"
      className="relative border-t border-rule bg-paper-2 py-20"
    >
      {/* Blueprint drafting corner crosshairs */}
      <div
        aria-hidden="true"
        className="pointer-events-none mx-auto hidden max-w-7xl justify-between px-4 sm:px-6 lg:flex lg:px-8"
      >
        <span className="-mt-[3.25rem] font-mono text-xs text-muted">+</span>
        <span className="-mt-[3.25rem] font-mono text-xs text-muted">+</span>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Kong-style Challenge Header + Segmented Pill Switch */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-rule-2 bg-paper px-3.5 py-1 text-xs font-semibold text-secondary">
            <span>The Boundary Problem</span>
            <span className="rounded bg-accent px-1.5 py-0.5 font-mono text-[0.68rem] font-bold text-accent-ink">
              CONTAINMENT
            </span>
          </div>

          <h2
            id="challenge-topology-heading"
            className="mt-4 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl"
          >
            Uncontrolled scans break production.
            <br className="hidden sm:inline" /> Unverified scope breaks trust.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-secondary sm:text-base">
            Switch between raw script execution and InfraGuard&apos;s authorization-first control
            plane to inspect how targets, egress, and proof behave.
          </p>

          {/* Segmented Toggle Pill */}
          <div
            role="tablist"
            aria-label="Execution architecture comparison"
            className="mt-7 inline-flex max-w-full rounded-full border border-rule-2 bg-paper p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isWith}
              onClick={() => setMode('without')}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97] sm:px-5 sm:text-sm ${
                !isWith
                  ? 'bg-danger text-accent-ink shadow-sm'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Without InfraGuard</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isWith}
              onClick={() => setMode('with')}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97] sm:px-5 sm:text-sm ${
                isWith
                  ? 'bg-accent text-accent-ink shadow-sm'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>With InfraGuard</span>
            </button>
          </div>
        </div>

        {/* Live Topology Canvas */}
        <div className="bg-security-grid corner-ticks mt-10 border border-rule bg-paper p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
            <div className="flex items-center gap-2.5">
              {isWith ? (
                <ShieldCheck className="h-4 w-4 text-accent-emerald" aria-hidden="true" />
              ) : (
                <ShieldAlert className="h-4 w-4 text-accent-rose" aria-hidden="true" />
              )}
              <span className="font-display text-base font-semibold text-primary sm:text-lg">
                {isWith
                  ? 'Contained Authorization & Evidence Plane'
                  : 'Fragmented Script Execution & Silent Drift'}
              </span>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                isWith
                  ? 'border-accent/40 bg-accent/10 text-accent-emerald'
                  : 'border-danger/40 bg-danger/10 text-accent-rose'
              }`}
            >
              {isWith ? 'FAIL-CLOSED · PINNED' : 'BYPASS RISK · UNVERIFIED'}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.22, ease: TRANSITION_EASE }}
              className="mt-6"
            >
              <div className="grid gap-3 md:grid-cols-4 md:gap-4">
                {nodes.map((node, index) => (
                  <div key={node.id} className="relative flex items-stretch">
                    <div
                      className={`flex w-full flex-col justify-between rounded border p-4 transition-colors ${
                        isWith
                          ? 'border-accent/35 bg-paper-2'
                          : 'border-danger/40 bg-danger/5'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[0.7rem] font-semibold text-muted">
                          STAGE {String(index + 1).padStart(2, '0')}
                        </span>
                        {isWith ? (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-accent-emerald"
                            aria-hidden="true"
                          />
                        ) : (
                          <FileWarning
                            className="h-4 w-4 shrink-0 text-accent-rose"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="mt-3 font-display text-sm font-semibold text-primary sm:text-base">
                        {node.label}
                      </div>
                      <p className="mt-1.5 font-mono text-xs leading-relaxed text-secondary">
                        {node.detail}
                      </p>
                    </div>
                    {index < nodes.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="hidden items-center justify-center pl-2 text-muted md:flex"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Decision / Audit Footer Bar inside Canvas */}
              <div className="code-surface mt-6 flex flex-col justify-between gap-3 rounded px-4 py-3 font-mono text-xs sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <span
                    style={{
                      color: isWith
                        ? 'var(--color-terminal-accent)'
                        : 'var(--color-terminal-danger)',
                    }}
                    className="font-semibold"
                  >
                    {isWith ? 'DECISION=ALLOW_PINNED' : 'WARN=UNCONTAINED_PATH'}
                  </span>
                  <span className="ml-2" style={{ color: 'var(--color-terminal-muted)' }}>
                    {isWith
                      ? 'grant_sha256=verified · netguard=dns-pinned+no-imds · coverage=0.97'
                      : 'no_grant_check · unpinned_binary_path · aborted_timeout=treated_as_0_findings'}
                  </span>
                </div>
                <span
                  className="shrink-0 rounded border px-2 py-0.5 text-[0.7rem]"
                  style={{
                    borderColor: 'var(--color-rule-code)',
                    color: isWith ? 'var(--color-terminal-cloud)' : 'var(--color-terminal-warn)',
                  }}
                >
                  {isWith ? 'audit.jsonl chained' : 'no audit trail'}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 3-Column Hairline Outcome Strip (Kong Section 3 Footer) */}
        <div className="mt-8 grid gap-6 border-t border-rule pt-8 md:grid-cols-3 md:divide-x md:divide-rule">
          {OUTCOME_COLUMNS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={idx === 0 ? 'md:pr-6' : idx === 1 ? 'md:px-6' : 'md:pl-6'}
              >
                <div className="flex items-center gap-2 text-primary">
                  <Icon className="h-4 w-4 shrink-0 text-accent-emerald" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold">{item.title}</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-secondary">{item.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
