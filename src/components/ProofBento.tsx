import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Cloud,
  FileCheck2,
  Lock,
  ServerCog,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PACKAGE_STATS } from '../data/infraguard';
import { SectionHeader } from './ui/SectionHeader';

const CARD_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface WorkflowRole {
  id: string;
  label: string;
  focus: string;
  headline: string;
  detail: string;
  command: string;
  metricLabel: string;
  metricValue: string;
}

const WORKFLOW_ROLES: WorkflowRole[] = [
  {
    id: 'platform',
    label: 'Platform Eng',
    focus: 'Scope & Kernel Boundaries',
    headline: 'Validate host syscalls and dry-run every run before any probe touches production.',
    detail:
      'infraguard doctor verifies Linux 5.6+ openat2, renameat2, and clean TLS environment variables; infraguard plan compiles deterministic schedules with zero outbound sockets.',
    command: 'infraguard doctor && infraguard plan --config ./prod.yaml',
    metricLabel: 'Plan network egress',
    metricValue: '0 requests',
  },
  {
    id: 'appsec',
    label: 'AppSec & CI',
    focus: 'Deterministic Regression Gates',
    headline: 'Fail builds on verified drift without flagging aborted probes as remediated.',
    detail:
      'Run edge, TLS, DNS, repo-secret, and manifest-pinned scanner checks inside isolated namespaces, then gate CI on exit codes 0 through 6 and conservative coverage diffs.',
    command: 'infraguard audit --config ./ci.yaml && infraguard diff --base ./prev.json --head ./out/report.json',
    metricLabel: 'Diff false-clear guard',
    metricValue: 'Coverage gated',
  },
  {
    id: 'cloud',
    label: 'Cloud & K8s',
    focus: 'Offline Snapshot Posture',
    headline: 'Find IAM PassRole chains and K8s hostPath escapes from exported JSON—zero live keys needed.',
    detail:
      'Ingests exported AWS IAM/S3/EC2/KMS and Kubernetes RBAC/Workload snapshots offline, enforces configured snapshot freshness, and ranks shared attack chokepoints.',
    command: 'infraguard correlate --report ./out/report.json',
    metricLabel: 'Cloud creds required',
    metricValue: 'None (JSON)',
  },
  {
    id: 'audit',
    label: 'Compliance & Audit',
    focus: 'Tamper-Evident Evidence',
    headline: 'Deliver hash-chained logs, CycloneDX 1.5 SBOMs, and off-host anchor verification.',
    detail:
      'Pairs every finding with authorization lease digests and Ed25519 manifest provenance, sealing audit.jsonl via ext4 fsync and verifying receipts via ig-anchor-1.',
    command: 'infraguard anchor --dir ./out && infraguard sbom --output ./bom.cdx.json',
    metricLabel: 'Evidence format',
    metricValue: 'JSONL + CDX 1.5',
  },
];

const ROLE_ICONS = [ServerCog, Terminal, Cloud, FileCheck2] as const;

export function ProofBento() {
  const shouldReduceMotion = useReducedMotion();
  const [roleIdx, setRoleIdx] = useState(0);
  const activeRole = WORKFLOW_ROLES[roleIdx] ?? WORKFLOW_ROLES[0];

  return (
    <section className="border-t border-rule bg-paper-2 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Operational Proof"
          eyebrowTone="cyan"
          title="Built for proof, not noisy checklists"
          description="Operational guarantees and measured Go core package test coverage from repository baseline."
          rightSlot={
            <Link
              to="/features"
              className="keycap-secondary inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2.5 text-xs font-semibold text-primary transition-transform duration-150 ease-out active:scale-[0.97]"
            >
              <span>Compare all capabilities</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        />

        {/* Asymmetric 12-Column Bento: 7/5 over 5/7 */}
        <div className="mt-8 grid gap-5 lg:grid-cols-12">
          {/* Tile 1: Remediation Ordering */}
          <motion.article
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.42, ease: CARD_EASE }}
            className="cut-panel flex flex-col justify-between p-6 sm:p-7 lg:col-span-7"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-accent-emerald">Dependency ordering</span>
                <Link
                  to="/features"
                  className="inline-flex items-center gap-1 font-medium text-secondary hover:text-primary active:scale-[0.97]"
                >
                  <span>See playbooks</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <h3 className="mt-3 font-display text-2xl font-semibold text-primary">
                Fix prerequisites before enforcing strict headers
              </h3>
              <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-secondary">
                InfraGuard sequences fixes in operational order so teams resolve TLS chains before
                strict HSTS and configure SPF/DKIM before setting DMARC reject.
              </p>
            </div>

            <div className="mt-6 divide-y divide-rule border-y border-rule text-xs">
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="font-semibold text-primary">1. Lock AWS PassRole &amp; IMDSv2</span>
                <span className="text-accent-emerald">Breaks 3 chains</span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="font-semibold text-primary">2. Restrict K8s hostPath mounts</span>
                <span className="text-accent-cyan">Removes node escape</span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="font-semibold text-primary">3. Apply strict HSTS &amp; DMARC</span>
                <span className="text-secondary">Safe after TLS + SPF pass</span>
              </div>
            </div>
          </motion.article>

          {/* Tile 2: Conservative Diff & Coverage */}
          <motion.article
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.42, delay: 0.08, ease: CARD_EASE }
            }
            className="cut-panel flex flex-col justify-between p-6 sm:p-7 lg:col-span-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-accent-cyan">Honest completeness</span>
                <Link
                  to="/roadmap"
                  className="inline-flex items-center gap-1 font-medium text-secondary hover:text-primary active:scale-[0.97]"
                >
                  <span>Release gates</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <h3 className="mt-3 font-display text-2xl font-semibold text-primary">
                Aborted probes never count as passing checks
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary">
                Conservative diff refuses to mark previous findings as fixed whenever timeouts or
                skipped snapshots leave coverage inconclusive.
              </p>
            </div>

            <div className="surface-alt mt-6 rounded-lg p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-secondary">Run coverage ratio</span>
                <span className="tabular-nums font-semibold text-accent-emerald">0.97 / 0.80 min</span>
              </div>
              <div
                className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-paper"
                aria-hidden="true"
              >
                <div className="h-full w-[97%] rounded-full bg-accent" />
              </div>
              <div className="mt-2.5 text-xs text-muted">
                1 timed-out probe preserved explicitly as incomplete
              </div>
            </div>
          </motion.article>

          {/* Tile 3: Core Package Test Coverage Micro-Bars (Factual PACKAGE_STATS) */}
          <motion.article
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.42, delay: 0.12, ease: CARD_EASE }
            }
            className="cut-panel flex flex-col justify-between p-6 sm:p-7 lg:col-span-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-accent-amber">Trust-core test coverage</span>
                <Link
                  to="/security"
                  className="inline-flex items-center gap-1 font-medium text-secondary hover:text-primary active:scale-[0.97]"
                >
                  <span>Boundary proofs</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <h3 className="mt-3 font-display text-2xl font-semibold text-primary">
                Isolated libraries tested zero-egress
              </h3>
            </div>

            <div className="mt-5 space-y-2.5">
              {PACKAGE_STATS.slice(0, 5).map((pkg) => (
                <div key={pkg.name} className="space-y-1">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-primary">{pkg.path}</span>
                    <span className="tabular-nums font-semibold text-accent-emerald">
                      {pkg.coverage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${pkg.coverage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.article>

          {/* Tile 4: Off-Host Anchored Proof & Containment */}
          <motion.article
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.42, delay: 0.16, ease: CARD_EASE }
            }
            className="cut-panel flex flex-col justify-between p-6 sm:p-7 lg:col-span-7"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-accent-emerald">Verifiable audit trail</span>
                <Link
                  to="/integrations"
                  className="inline-flex items-center gap-1 font-medium text-secondary hover:text-primary active:scale-[0.97]"
                >
                  <span>Adapter rules</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <h3 className="mt-3 font-display text-2xl font-semibold text-primary">
                Third-party scanners stay contained; ledgers anchor off-host
              </h3>
              <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-secondary">
                Dial-time DNS pinning stops IMDS/rebinding SSRF, optional binaries require SHA-256
                manifest matches, and every run seals hash-chained events plus CycloneDX 1.5 SBOMs.
              </p>
            </div>

            <div className="mt-6 grid gap-3 border-t border-rule pt-4 text-xs sm:grid-cols-3">
              <div className="flex items-center gap-2 text-primary">
                <Lock className="h-4 w-4 shrink-0 text-accent-emerald" aria-hidden="true" />
                <span>Grant lease SHA-256 bound</span>
              </div>
              <div className="flex items-center gap-2 text-primary">
                <ShieldCheck className="h-4 w-4 shrink-0 text-accent-cyan" aria-hidden="true" />
                <span>Off-host ig-anchor-1 proof</span>
              </div>
              <div className="flex items-center gap-2 text-primary">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-emerald" aria-hidden="true" />
                <span>CycloneDX 1.5 + license gate</span>
              </div>
            </div>
          </motion.article>
        </div>

        {/* Kong-Inspired Interactive Role Workflow Deck (Bottom Tab Selector Bar) */}
        <div className="corner-ticks mt-10 border border-rule bg-paper">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeRole.id}
              role="tabpanel"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.18, ease: CARD_EASE }}
              className="grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-8">
                <div className="font-mono text-xs font-semibold text-accent-cyan">
                  {activeRole.focus}
                </div>
                <h3 className="mt-2 font-display text-xl font-semibold text-primary sm:text-2xl">
                  &ldquo;{activeRole.headline}&rdquo;
                </h3>
                <p className="mt-2.5 max-w-[65ch] text-sm leading-relaxed text-secondary">
                  {activeRole.detail}
                </p>
                <div className="code-surface mt-4 inline-block max-w-full overflow-x-auto rounded px-3.5 py-2 font-mono text-xs">
                  <span style={{ color: 'var(--color-terminal-accent)' }}>$ {activeRole.command}</span>
                </div>
              </div>

              <div className="border-t border-rule pt-4 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <div className="font-mono text-xs font-medium text-muted">
                  {activeRole.metricLabel}
                </div>
                <div className="mt-1 font-display text-3xl font-bold tracking-tight text-accent-emerald sm:text-4xl">
                  {activeRole.metricValue}
                </div>
                <Link
                  to="/use-cases"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-accent-emerald"
                >
                  <span>Inspect role playbooks</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Equal-Width Hairline Tab Selector Bar */}
          <div
            role="tablist"
            aria-label="Team workflow perspectives"
            className="grid grid-cols-2 divide-y divide-rule border-t border-rule sm:grid-cols-4 sm:divide-x sm:divide-y-0"
          >
            {WORKFLOW_ROLES.map((role, idx) => {
              const selected = idx === roleIdx;
              const RoleIcon = ROLE_ICONS[idx] ?? Terminal;
              return (
                <button
                  key={role.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setRoleIdx(idx)}
                  className={`flex items-center justify-center gap-2 px-4 py-3.5 text-xs font-semibold transition-colors sm:text-sm ${
                    selected
                      ? 'bg-paper-3 text-primary'
                      : 'bg-paper-2 text-secondary hover:bg-paper-3/60 hover:text-primary'
                  }`}
                >
                  <RoleIcon
                    className={`h-4 w-4 ${selected ? 'text-accent-emerald' : 'text-muted'}`}
                    aria-hidden="true"
                  />
                  <span>{role.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
