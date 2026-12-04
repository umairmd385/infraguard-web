import { motion } from 'framer-motion';
import { ShieldCheck, Cpu, Bug, FileCode2, Lock } from 'lucide-react';
import { PACKAGE_STATS, MILESTONES } from '../data/infraguard';

export function VerificationMetrics() {
  return (
    <section id="verification" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3 py-1 font-mono text-xs text-cyan-500">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>EVIDENCE-BACKED VERIFICATION · M1-A</span>
          </div>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Tested, Fuzzed &amp; Import-Audited
          </h2>
          <p className="mt-2 max-w-2xl text-secondary">
            Every M1-A package carries unit, race-detector, negative-security, and fuzz verification
            logged under <code className="text-primary">evidence/m1-a-r1/</code>.
          </p>
        </div>

        {/* Top Highlight Cards + Package Coverage Split */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Left 5 Cols: 2x2 KPI Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 xl:grid-cols-2 content-start">
            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-secondary">
                <span>Fuzz Executions</span>
                <Bug className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="mt-3 font-display text-3xl font-bold text-primary">26.8M+</div>
              <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                10.4M <code className="text-primary">FuzzParse</code> + 16.4M{' '}
                <code className="text-primary">FuzzCanonical</code> runs with zero failures.
              </p>
            </div>

            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-secondary">
                <span>govulncheck v1.10.0</span>
                <ShieldCheck className="h-4 w-4 text-cyan-500" />
              </div>
              <div className="mt-3 font-display text-3xl font-bold text-emerald-500">0 Vulns</div>
              <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                Minimal tree: <code className="text-primary">yaml/v3</code>,{' '}
                <code className="text-primary">x/net/idna</code>, and{' '}
                <code className="text-primary">x/sys</code>.
              </p>
            </div>

            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-secondary">
                <span>Static Binary Audit</span>
                <Lock className="h-4 w-4 text-amber-500" />
              </div>
              <div className="mt-3 font-display text-3xl font-bold text-primary">0 Sockets</div>
              <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                Shipped binary test verifies <code className="text-primary">net</code>,{' '}
                <code className="text-primary">crypto/tls</code>, and{' '}
                <code className="text-primary">os/exec</code> are absent.
              </p>
            </div>

            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-secondary">
                <span>Race-Checked Suite</span>
                <Cpu className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="mt-3 font-display text-3xl font-bold text-primary">100% Pass</div>
              <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                <code className="text-primary">go test -race -count=1 ./...</code> clean across all
                8 Go packages.
              </p>
            </div>
          </div>

          {/* Right 7 Cols: Package Coverage Bars */}
          <div className="surface-card rounded-2xl p-6 lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-primary">
                Statement Coverage by Package
              </h3>
              <span className="font-mono text-xs text-muted">evidence/m1-a-r1/final</span>
            </div>

            <div className="space-y-4">
              {PACKAGE_STATS.map((pkg, idx) => (
                <motion.div
                  key={pkg.name}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.04 }}
                  className="rounded-xl p-3.5 surface-alt"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileCode2 className="h-4 w-4 text-emerald-500" />
                      <span className="font-mono text-xs font-semibold text-primary">
                        {pkg.path}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="hidden sm:flex gap-1">
                        {pkg.controls.map((c) => (
                          <span
                            key={c}
                            className="rounded px-1.5 py-0.5 font-mono text-[10px] surface-card text-secondary"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                      <span className="font-mono text-xs font-bold text-emerald-500">
                        {pkg.coverage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-500/20">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${pkg.coverage}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.75, delay: 0.08 + idx * 0.03, ease: 'easeOut' }}
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400"
                    />
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-secondary">
                    {pkg.responsibility}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Milestone Roadmap */}
        <div className="mt-14 surface-card rounded-2xl p-6 sm:p-8">
          <div>
            <h3 className="font-display text-2xl font-bold text-primary">
              Gated Milestone Roadmap (M0 → M10)
            </h3>
            <p className="mt-1 text-sm text-secondary">
              Each gate requires threat-model updates, negative security tests, and independent
              review before the next gate opens.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {MILESTONES.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border p-4 ${
                  m.status === 'current'
                    ? 'border-emerald-500/60 bg-emerald-500/10'
                    : m.status === 'complete'
                      ? 'border-cyan-500/35 bg-cyan-500/[0.06]'
                      : 'surface-alt'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-primary">{m.id}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase font-semibold ${
                      m.status === 'current'
                        ? 'bg-emerald-500/20 text-emerald-500'
                        : m.status === 'complete'
                          ? 'bg-cyan-500/20 text-cyan-500'
                          : 'surface-card text-muted'
                    }`}
                  >
                    {m.status === 'current' ? 'Built · Review' : m.status}
                  </span>
                </div>
                <h4 className="mt-2 font-display text-base font-semibold text-primary">
                  {m.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-secondary">{m.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {m.deliverables.map((d) => (
                    <span
                      key={d}
                      className="rounded px-2 py-0.5 font-mono text-[10px] surface-card text-secondary"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
