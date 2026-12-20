import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Cpu,
  Bug,
  FileCode2,
  Lock,
  Download,
  ArrowRight,
  Ban,
  PackageCheck,
} from 'lucide-react';
import { PACKAGE_STATS, MILESTONES, M6_STATE_DIFF_EXAMPLES } from '../data/infraguard';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionHeader } from '../components/ui/SectionHeader';
import { usePageMeta } from '../hooks/usePageMeta';

type PkgFilter = 'all' | 'perfect' | 'kernel';

const REMAINING_DIRECT_DEPS = [
  { pkg: 'gopkg.in/yaml.v3', role: 'Strict YAML AST node inspection (zero implicit coercion)' },
  { pkg: 'golang.org/x/net/idna', role: 'IDNA2008 canonical hostname validation' },
  { pkg: 'golang.org/x/sys/unix', role: 'Direct openat2 & renameat2 Linux syscalls' },
] as const;

const ISOLATED_STDLIB_GATES = [
  { pkg: 'net', boundary: 'Isolated strictly to netguard + sandbox proxy' },
  { pkg: 'net/http', boundary: 'Disabled redirects + pinned dialer only' },
  { pkg: 'crypto/tls', boundary: 'Baseline TLS probe + strict TLS settings only' },
  { pkg: 'os/exec', boundary: 'Isolated strictly to manifest-pinned sandbox' },
] as const;

export function RoadmapPage() {
  const [pkgFilter, setPkgFilter] = useState<PkgFilter>('all');

  usePageMeta({
    title: 'Roadmap and Qualification: InfraGuard',
    description:
      'InfraGuard development roadmap (M0–M10 + R1–R3 containment), package coverage & fuzz evidence, state diff examples, and remaining pre-v1.0 release gates.',
  });

  const filteredPackages = PACKAGE_STATS.filter((pkg) => {
    if (pkgFilter === 'perfect') return pkg.coverage === 100.0;
    if (pkgFilter === 'kernel') return pkg.name === 'safefile' || pkg.name === 'platform';
    return true;
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Roadmap"
        eyebrow="Gated Development & Evidence"
        eyebrowTone="emerald"
        title="Roadmap, Gates & Qualification Status"
        description="Every milestone gate requires requirements, threat-model updates, negative security tests, and independent security review before the next opens."
        aside={
          <div className="flex flex-wrap gap-2">
            <a
              href="#milestones"
              className="surface-card rounded-xl px-3.5 py-2 text-xs font-medium text-secondary transition-colors hover:border-accent/45 hover:text-primary"
            >
              Milestones (M0–M10)
            </a>
            <a
              href="#coverage"
              className="surface-card rounded-xl px-3.5 py-2 text-xs font-medium text-secondary transition-colors hover:border-accent/45 hover:text-primary"
            >
              Core Evidence
            </a>
            <a
              href="#supply-chain"
              className="surface-card rounded-xl px-3.5 py-2 text-xs font-medium text-secondary transition-colors hover:border-accent/45 hover:text-primary"
            >
              Import Audit
            </a>
          </div>
        }
      />

      {/* Gated Milestone Roadmap */}
      <section id="roadmap" className="scroll-mt-20 border-b py-18" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Milestone Order: M0 → M1 (A, B, E, C, D, Q) → M2–M10"
            eyebrowTone="cyan"
            title="Development Roadmap"
            description="CI/workflow success is distinct from independent qualification acceptance and production readiness."
            rightSlot={
              <Link
                to="/downloads"
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View Artifact Status</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />

          <div className="surface-card mt-6 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-primary">
                CLI Implementation Complete (M0–M10 + R1–R3 on main; O-4 Review &amp; Power-Loss Tests Open for v1.0)
              </span>
              <span className="tabular-nums font-mono font-bold text-accent-emerald">100% CLI</span>
            </div>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-paper-3">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
                className="h-full rounded-full bg-accent"
              />
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {MILESTONES.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 ${
                  m.status === 'current'
                    ? 'border-warn/55 bg-warn/10'
                    : 'border-accent/40 bg-accent/5'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-primary">{m.id}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        m.status === 'current'
                          ? 'bg-warn/20 text-accent-amber'
                          : 'bg-accent/20 text-accent-emerald'
                      }`}
                    >
                      {m.statusLabel}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-semibold text-primary">
                    {m.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-secondary">{m.summary}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {m.deliverables.map((d) => (
                    <span
                      key={d}
                      className="surface-alt rounded px-2 py-0.5 text-xs text-secondary"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="surface-card mt-8 rounded-2xl border-accent/35 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-primary">
                  M6 Run-to-Run State Diff: {M6_STATE_DIFF_EXAMPLES[0].label}
                </h3>
              </div>
              <span className="rounded-full border border-accent/35 bg-accent/12 px-3 py-1 font-mono text-xs font-semibold text-accent-emerald">
                {M6_STATE_DIFF_EXAMPLES[0].conclusiveRatio}
              </span>
            </div>
            <p className="mt-2 font-mono text-xs text-secondary">
              {M6_STATE_DIFF_EXAMPLES[0].ledgerStatus} (Exit {M6_STATE_DIFF_EXAMPLES[0].exitCode})
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {M6_STATE_DIFF_EXAMPLES[0].deltas.map((delta) => (
                <div key={delta.surface} className="surface-alt rounded-xl p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-primary">{delta.surface}</span>
                    <span
                      className={
                        delta.tone === 'rose'
                          ? 'font-medium text-accent-rose'
                          : delta.tone === 'emerald'
                            ? 'font-medium text-accent-emerald'
                            : delta.tone === 'amber'
                              ? 'font-medium text-accent-amber'
                              : 'font-medium text-accent-cyan'
                      }
                    >
                      {delta.change}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-secondary">{delta.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* KPI Hairline Strip */}
      <section className="border-b py-12" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className="hairline-grid grid gap-px overflow-hidden rounded-2xl border sm:grid-cols-2 lg:grid-cols-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="p-6" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div className="flex items-center justify-between text-xs text-secondary">
                <span>Fuzz Executions (M1-A)</span>
                <Bug className="h-4 w-4 text-accent-emerald" />
              </div>
              <div className="tabular-nums mt-3 font-display text-3xl font-bold text-primary">
                26.8M+
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                10.4M <code className="text-primary">FuzzParse</code> + 16.4M{' '}
                <code className="text-primary">FuzzCanonical</code> runs with zero failures.
              </p>
            </div>

            <div className="p-6" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div className="flex items-center justify-between text-xs text-secondary">
                <span>govulncheck v1.10.0</span>
                <ShieldCheck className="h-4 w-4 text-accent-emerald" />
              </div>
              <div className="tabular-nums mt-3 font-display text-3xl font-bold text-accent-emerald">
                0 Vulns
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                Minimal tree: <code className="text-primary">yaml/v3</code>,{' '}
                <code className="text-primary">x/net/idna</code>, and{' '}
                <code className="text-primary">x/sys</code>.
              </p>
            </div>

            <div className="p-6" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div className="flex items-center justify-between text-xs text-secondary">
                <span>Network Package Gate</span>
                <Lock className="h-4 w-4 text-accent-cyan" />
              </div>
              <div className="tabular-nums mt-3 font-display text-3xl font-bold text-primary">
                1 Boundary
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                Only <code className="text-primary">netguard</code> holds direct{' '}
                <code className="text-primary">net</code> dials; offline commands use zero network.
              </p>
            </div>

            <div className="p-6" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div className="flex items-center justify-between text-xs text-secondary">
                <span>Race-Checked Suite</span>
                <Cpu className="h-4 w-4 text-accent-cyan" />
              </div>
              <div className="tabular-nums mt-3 font-display text-3xl font-bold text-primary">
                100% Pass
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                <code className="text-primary">go test -race -count=1 ./...</code> clean across
                accepted packages.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Package Coverage */}
      <section
        id="coverage"
        className="scroll-mt-20 border-b py-18"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="M1-A Baseline Package Audit"
            eyebrowTone="emerald"
            title="Statement Coverage by Package"
            description="Every M1-A package operates with zero network access and strict control traceability."
            rightSlot={
              <div
                role="tablist"
                aria-label="Filter packages"
                className="surface-card flex items-center gap-1 rounded-xl p-1"
              >
                {[
                  { id: 'all' as const, label: `All (${PACKAGE_STATS.length})` },
                  { id: 'perfect' as const, label: '100% Covered (2)' },
                  { id: 'kernel' as const, label: 'Kernel / OS (2)' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={pkgFilter === tab.id}
                    onClick={() => setPkgFilter(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs transition-colors ${
                      pkgFilter === tab.id
                        ? 'bg-accent font-semibold text-accent-ink'
                        : 'text-secondary hover:text-primary'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            }
          />

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {filteredPackages.map((pkg, idx) => (
              <motion.div
                key={pkg.name}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.03 }}
                className="surface-card flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileCode2 className="h-4 w-4 text-accent-emerald" aria-hidden="true" />
                      <span className="font-mono text-xs font-semibold text-primary">
                        {pkg.path}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="surface-alt rounded px-2 py-0.5 text-xs text-muted">
                        net: {pkg.networkAccess}
                      </span>
                      <span className="tabular-nums font-mono text-xs font-bold text-accent-emerald">
                        {pkg.coverage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-paper-3">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${pkg.coverage}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.65, delay: 0.05 + idx * 0.03, ease: 'easeOut' }}
                      className="h-full rounded-full bg-accent"
                    />
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-secondary">
                    {pkg.responsibility}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {pkg.controls.map((c) => (
                    <span
                      key={c}
                      className="surface-alt rounded px-2 py-0.5 text-xs text-secondary"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Supply Chain & Import Ledger */}
      <section id="supply-chain" className="scroll-mt-20 py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Minimal dependencies, zero ambient network capability"
            description="An automated binary audit verifies that banned stdlib packages are never linked into the compiled binary."
          />

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="surface-card rounded-2xl p-6 lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-semibold text-accent-emerald">
                <PackageCheck className="h-4 w-4" aria-hidden="true" />
                <span>Audited Direct Dependencies (3) — Zero Cloud SDKs</span>
              </div>
              <div className="mt-4 space-y-3">
                {REMAINING_DIRECT_DEPS.map((dep) => (
                  <div
                    key={dep.pkg}
                    className="surface-alt flex flex-col justify-between gap-1 rounded-xl px-4 py-3 sm:flex-row sm:items-center"
                  >
                    <code className="font-mono text-xs font-semibold text-primary">{dep.pkg}</code>
                    <span className="text-xs text-secondary">{dep.role}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="surface-card rounded-2xl p-6 lg:col-span-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-accent-rose">
                <Ban className="h-4 w-4" aria-hidden="true" />
                <span>Isolated Privileged Capabilities</span>
              </div>
              <div className="mt-4 space-y-2.5">
                {ISOLATED_STDLIB_GATES.map((item) => (
                  <div
                    key={item.pkg}
                    className="surface-alt flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs"
                  >
                    <code className="text-primary">{item.pkg}</code>
                    <span className="text-right text-xs text-secondary">{item.boundary}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
