import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Download,
  ArrowRight,
  ShieldAlert,
  Lock,
  EyeOff,
  GitBranch,
  Terminal,
  CheckCircle2,
  Copy,
  Check,
  XCircle,
} from 'lucide-react';
import { HeroGraphic } from '../components/HeroGraphic';
import { TrustedPathDiagram } from '../components/TrustedPathDiagram';
import { ArchitecturePipeline } from '../components/ArchitecturePipeline';
import { ConfigSimulator } from '../components/ConfigSimulator';
import { VerificationMetrics } from '../components/VerificationMetrics';
import { RELEASE_META } from '../data/infraguard';

export function LandingPage() {
  const [copiedCmd, setCopiedCmd] = useState(false);
  const quickCmd = 'env -u SSL_CERT_FILE -u SSL_CERT_DIR -u GODEBUG ./bin/infraguard doctor';

  const handleCopyQuick = async () => {
    try {
      await navigator.clipboard.writeText(quickCmd);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-security-grid pb-20 pt-14 sm:pt-20 lg:pb-28">
        <div className="pointer-events-none absolute inset-0 bg-radial-glow" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Editorial Copy */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-500">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-mono">
                    {RELEASE_META.milestone} · {RELEASE_META.commit}
                  </span>
                </span>
                <span className="rounded-full px-3 py-1 font-mono text-[11px] surface-alt text-secondary">
                  Apache-2.0 · Go {RELEASE_META.goVersion}
                </span>
              </div>

              <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-primary sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                Infrastructure auditing engineered to{' '}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
                  fail closed
                </span>
                .
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-secondary sm:text-lg">
                A Linux-hardened security auditor built in Go for DevOps, SRE, and security teams.
                Milestone <strong className="text-primary">M1-A</strong> enforces kernel-locked
                config reads (<code className="text-emerald-500">openat2</code>), strict YAML
                parsing, and bounded redaction—with{' '}
                <span className="font-medium text-cyan-500">
                  zero network or subprocess capability
                </span>
                .
              </p>

              {/* CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/setup"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_8px_30px_rgba(16,185,129,0.35)] transition-all hover:bg-emerald-400 hover:-translate-y-0.5"
                >
                  <Download className="h-4 w-4" />
                  <span>Setup &amp; Download Binaries</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href="#architecture"
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all surface-card text-primary hover:-translate-y-0.5"
                >
                  <Terminal className="h-4 w-4 text-cyan-500" />
                  <span>Explore Architecture</span>
                </a>
              </div>

              {/* Inline Quick-Copy Command Pill */}
              <div className="mt-7 flex items-center justify-between gap-3 rounded-xl bg-[#070B14] border border-slate-800/90 px-4 py-2.5 shadow-inner max-w-xl">
                <div className="flex items-center gap-2 overflow-x-auto font-mono text-xs text-slate-300">
                  <span className="text-emerald-400 select-none">$</span>
                  <code className="whitespace-nowrap">{quickCmd}</code>
                </div>
                <button
                  type="button"
                  onClick={handleCopyQuick}
                  className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300"
                >
                  {copiedCmd ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span className="text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Trust Badges */}
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Linux 5.6+ (amd64 verified)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  4.1 MiB standalone binary
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  0 govulncheck findings
                </span>
              </div>
            </motion.div>

            {/* Right Interactive Graphic */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <HeroGraphic />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Asymmetric 12-Col Bento Guarantees Grid */}
      <section
        className="border-t py-20"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-500">
                Core Security Invariants
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-primary">
                Designed around refusal, not permissiveness
              </h2>
            </div>
            <p className="max-w-md text-sm text-secondary">
              Every input boundary assumes hostile files, tampered environment variables, or
              accidental operator typos.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Bento Card 1 (7 cols): Fail-Closed Precedence */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="surface-card rounded-2xl p-6 sm:p-7 lg:col-span-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                    <Lock className="h-5 w-5 text-emerald-500" />
                  </div>
                  <span className="rounded-md px-2.5 py-1 font-mono text-[11px] surface-alt text-secondary">
                    S13 · Deterministic Exit Order
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-primary">
                  Fail-Closed by Default
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary">
                  Malformed YAML, unknown keys, symlinked directories, missing grants, or tampered
                  TLS environment variables halt execution deterministically before any target
                  contact can occur.
                </p>
              </div>

              {/* Mini Precedence Strip */}
              <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { step: '1. CLI Args', code: 'Exit 2' },
                  { step: '2. Host/Env', code: 'Exit 6' },
                  { step: '3. YAML/Path', code: 'Exit 2' },
                  { step: '4. Grant/Authz', code: 'Exit 3' },
                ].map((gate) => (
                  <div
                    key={gate.step}
                    className="rounded-xl px-3 py-2 surface-alt flex flex-col"
                  >
                    <span className="font-mono text-[10px] text-muted">{gate.step}</span>
                    <span className="font-mono text-xs font-semibold text-emerald-500">
                      {gate.code}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Bento Card 2 (5 cols): Zero Overclaiming */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.06 }}
              className="surface-card rounded-2xl p-6 sm:p-7 lg:col-span-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10">
                    <ShieldAlert className="h-5 w-5 text-cyan-500" />
                  </div>
                  <span className="rounded-md px-2.5 py-1 font-mono text-[11px] surface-alt text-secondary">
                    S20 · ADR-0008
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-primary">
                  Honest Output, Zero Overclaiming
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary">
                  Exit 0 never certifies that a system is secure. Every command explicitly
                  separates what was verified from what remains unchecked.
                </p>
              </div>

              <div className="mt-6 rounded-xl bg-[#070B14] border border-slate-800 p-3.5 font-mono text-[11px] space-y-1">
                <div className="text-emerald-400">Checked: syntax, schema, limits, names.</div>
                <div className="text-slate-400">Not checked: grants, DNS, reachability.</div>
              </div>
            </motion.div>

            {/* Bento Card 3 (5 cols): Redacted Single-Writer Sink */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.1 }}
              className="surface-card rounded-2xl p-6 sm:p-7 lg:col-span-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10">
                    <EyeOff className="h-5 w-5 text-amber-500" />
                  </div>
                  <span className="rounded-md px-2.5 py-1 font-mono text-[11px] surface-alt text-secondary">
                    S11 · 100% Coverage
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-primary">
                  Redacted Single-Writer Sink
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary">
                  All stdout/stderr lines flow through <code className="text-amber-500">output.Sink</code>:
                  stripping ANSI/bidi control chars, masking secrets, and capping lines at 1,024 B.
                </p>
              </div>

              <div className="mt-6 rounded-xl bg-[#070B14] border border-slate-800 p-3.5 font-mono text-[11px] space-y-1.5">
                <div className="flex items-center justify-between text-rose-400">
                  <span>Authorization: Bearer sk_live_98…</span>
                  <span className="text-[10px] uppercase">blocked</span>
                </div>
                <div className="flex items-center justify-between text-emerald-400">
                  <span>Authorization: Bearer [REDACTED]</span>
                  <span className="text-[10px] uppercase">emitted</span>
                </div>
              </div>
            </motion.div>

            {/* Bento Card 4 (7 cols): Zero Implicit Scope */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.14 }}
              className="surface-card rounded-2xl p-6 sm:p-7 lg:col-span-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                    <GitBranch className="h-5 w-5 text-emerald-500" />
                  </div>
                  <span className="rounded-md px-2.5 py-1 font-mono text-[11px] surface-alt text-secondary">
                    S02 · S14 · S19
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-primary">
                  Zero Implicit Scope &amp; Canonical Hostnames
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary">
                  Exact IDNA-canonical hostnames and masked CIDRs only—never wildcard expansions,
                  auto-remediation, or legacy <code className="text-emerald-500">inet_aton</code>{' '}
                  obfuscations.
                </p>
              </div>

              <div className="mt-6 grid gap-2 sm:grid-cols-3 font-mono text-[11px]">
                <div className="flex items-center gap-2 rounded-xl px-3 py-2 surface-alt">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  <span className="text-primary">Example.COM. &rarr; example.com</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl px-3 py-2 surface-alt">
                  <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                  <span className="text-secondary">2130706433 (rejected)</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl px-3 py-2 surface-alt">
                  <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                  <span className="text-secondary">169.254.169.254 (IMDS)</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ADR-0012 Kernel Path Walk */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <TrustedPathDiagram />
        </div>
      </section>

      {/* Architecture Pipeline */}
      <ArchitecturePipeline />

      {/* Interactive Config Simulator */}
      <ConfigSimulator />

      {/* Verification & Roadmap */}
      <VerificationMetrics />

      {/* Bottom CTA */}
      <section
        className="border-t py-20"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1 font-mono text-xs font-medium text-emerald-500">
            READY TO QUALIFY YOUR HOST
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Download the M1-A binary &amp; verify your Linux host in 60 seconds
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-secondary">
            Verify SHA-256 integrity, run <code className="text-emerald-500">infraguard doctor</code>
            , configure an ADR-0012 trusted directory, and generate a strict validated YAML config.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/setup"
              className="inline-flex items-center gap-2.5 rounded-xl bg-emerald-500 px-7 py-4 text-sm font-semibold text-slate-950 shadow-[0_8px_30px_rgba(16,185,129,0.35)] transition-all hover:bg-emerald-400 hover:-translate-y-0.5"
            >
              <Download className="h-4 w-4" />
              <span>Go to Setup &amp; Binary Downloads</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
