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
import { PACKAGE_STATS, MILESTONES } from '../data/infraguard';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionHeader } from '../components/ui/SectionHeader';
import { usePageMeta } from '../hooks/usePageMeta';

type PkgFilter = 'all' | 'perfect' | 'kernel';

const DIRECT_DEPS = [
  { pkg: 'gopkg.in/yaml.v3', role: 'Strict YAML AST node inspection (no map coercion)' },
  { pkg: 'golang.org/x/net/idna', role: 'IDNA2008 canonical hostname validation' },
  { pkg: 'golang.org/x/sys/unix', role: 'Direct openat2 & renameat2 Linux syscalls' },
] as const;

const BANNED_IMPORTS = ['net', 'net/http', 'crypto/tls', 'os/exec'] as const;

export function VerificationPage() {
  const [pkgFilter, setPkgFilter] = useState<PkgFilter>('all');

  usePageMeta({
    title: 'Verification & Roadmap — InfraGuard',
    description:
      'Audit InfraGuard M1-A test evidence: 26.8M+ fuzz executions, 0 govulncheck vulnerabilities, zero net/exec binary imports, per-package statement coverage, and the M0–M10 roadmap.',
  });

  const filteredPackages = PACKAGE_STATS.filter((pkg) => {
    if (pkgFilter === 'perfect') return pkg.coverage === 100.0;
    if (pkgFilter === 'kernel') return pkg.name === 'safefile' || pkg.name === 'platform';
    return true;
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Verification"
        eyebrow="Evidence-Backed Verification · M1-A"
        eyebrowTone="amber"
        title="Tested, Fuzzed & Import-Audited"
        description={
          <>
            Every M1-A package carries unit, race-detector, negative-security, and fuzz verification
            logged under <code className="text-primary">evidence/m1-a-r1/</code>.
          </>
        }
        aside={
          <div className="flex flex-wrap gap-2">
            <a
              href="#coverage"
              className="surface-card rounded-xl px-3.5 py-2 font-mono text-xs text-secondary transition-colors hover:border-amber-500/40 hover:text-primary"
            >
              Package Coverage
            </a>
            <a
              href="#supply-chain"
              className="surface-card rounded-xl px-3.5 py-2 font-mono text-xs text-secondary transition-colors hover:border-amber-500/40 hover:text-primary"
            >
              Import Audit
            </a>
            <a
              href="#roadmap"
              className="surface-card rounded-xl px-3.5 py-2 font-mono text-xs text-secondary transition-colors hover:border-amber-500/40 hover:text-primary"
            >
              Roadmap
            </a>
          </div>
        }
      />

      {/* KPI Hairline Strip */}
      <section className="border-b py-12" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className="hairline-grid grid gap-px overflow-hidden rounded-2xl border sm:grid-cols-2 lg:grid-cols-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="p-6" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <div className="flex items-center justify-between text-xs text-secondary">
                <span>Fuzz Executions</span>
                <Bug className="h-4 w-4 text-accent-amber" />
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
                <span>Static Binary Audit</span>
                <Lock className="h-4 w-4 text-accent-amber" />
              </div>
              <div className="tabular-nums mt-3 font-display text-3xl font-bold text-primary">
                0 Sockets
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                Shipped binary test verifies <code className="text-primary">net</code>,{' '}
                <code className="text-primary">crypto/tls</code>, and{' '}
                <code className="text-primary">os/exec</code> are absent.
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
                <code className="text-primary">go test -race -count=1 ./...</code> clean across all 8
                Go packages.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Statement Coverage by Package */}
      <section
        id="coverage"
        className="scroll-mt-20 border-b py-18"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="evidence/m1-a-r1/final"
            eyebrowTone="amber"
            title="Statement Coverage by Package"
            description="Every implemented M1-A package operates with zero network access and strict control traceability."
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
                    className={`rounded-lg px-3 py-1.5 font-mono text-xs transition-colors ${
                      pkgFilter === tab.id
                        ? 'bg-amber-500 font-semibold text-zinc-950'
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
                      <FileCode2 className="h-4 w-4 text-accent-amber" />
                      <span className="font-mono text-xs font-semibold text-primary">
                        {pkg.path}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="surface-alt rounded px-2 py-0.5 font-mono text-[10px] text-muted">
                        net: {pkg.networkAccess}
                      </span>
                      <span className="tabular-nums font-mono text-xs font-bold text-accent-emerald">
                        {pkg.coverage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-500/20">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${pkg.coverage}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.65, delay: 0.05 + idx * 0.03, ease: 'easeOut' }}
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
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
                      className="surface-alt rounded px-2 py-0.5 font-mono text-[10px] text-secondary"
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

      {/* Supply Chain & Binary Import Ledger */}
      <section
        id="supply-chain"
        className="scroll-mt-20 border-b py-18"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Supply Chain & Import Isolation"
            eyebrowTone="cyan"
            title="Minimal Dependencies, Zero Ambient Network Capability"
            description="An automated binary audit verifies that banned stdlib packages are never linked into the compiled M1-A executable."
          />

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="surface-card rounded-2xl p-6 lg:col-span-7">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent-emerald">
                <PackageCheck className="h-4 w-4" />
                <span>Audited Direct Dependencies (3)</span>
              </div>
              <div className="mt-4 space-y-3">
                {DIRECT_DEPS.map((dep) => (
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
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent-rose">
                <Ban className="h-4 w-4" />
                <span>Banned Binary Imports (M1-A)</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {BANNED_IMPORTS.map((mod) => (
                  <div
                    key={mod}
                    className="surface-alt flex items-center justify-between rounded-xl px-3.5 py-2.5 font-mono text-xs"
                  >
                    <span className="text-primary">{mod}</span>
                    <span className="text-[10px] font-semibold uppercase text-accent-rose">
                      Absent
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs leading-relaxed text-secondary">
                Verified via <code className="text-primary">go list -deps</code> and symbol
                inspection in the shipped <code className="text-primary">linux/amd64</code> binary.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Gated Milestone Roadmap */}
      <section id="roadmap" className="scroll-mt-20 py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Gated Delivery"
            eyebrowTone="amber"
            title="Milestone Roadmap (M0 → M10)"
            description="Each gate requires threat-model updates, negative security tests, and independent review before the next gate opens."
            rightSlot={
              <Link
                to="/setup"
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download M1-A Binary</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {MILESTONES.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 ${
                  m.status === 'current'
                    ? 'border-amber-500/55 bg-amber-500/[0.08]'
                    : m.status === 'complete'
                      ? 'border-emerald-500/35 bg-emerald-500/[0.05]'
                      : 'surface-card'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-primary">{m.id}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        m.status === 'current'
                          ? 'bg-amber-500/20 text-accent-amber'
                          : m.status === 'complete'
                            ? 'bg-emerald-500/20 text-accent-emerald'
                            : 'surface-alt text-muted'
                      }`}
                    >
                      {m.status === 'current' ? 'Built · Review' : m.status}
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
                      className="surface-alt rounded px-2 py-0.5 font-mono text-[10px] text-secondary"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
