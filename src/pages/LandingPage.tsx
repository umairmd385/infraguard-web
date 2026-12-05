import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Download,
  ArrowRight,
  ArrowUpRight,
  ShieldAlert,
  Lock,
  EyeOff,
  FolderLock,
  Terminal,
  CheckCircle2,
  Layers,
  TerminalSquare,
  ShieldCheck,
} from 'lucide-react';
import { HeroGraphic } from '../components/HeroGraphic';
import { CopyButton } from '../components/ui/CopyButton';
import { SectionHeader } from '../components/ui/SectionHeader';
import { RELEASE_META } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

const INVARIANTS = [
  {
    title: 'Fail-Closed Precedence',
    tag: 'S13 · Exit Order',
    icon: Lock,
    tone: 'text-accent-amber',
    description:
      'Malformed YAML, unknown keys, symlinked directories, missing grants, or hostile TLS env vars halt execution deterministically before any target contact.',
    meta: '1. CLI (2) → 2. Env (6) → 3. YAML (2) → 4. Authz (3)',
    to: '/simulator',
    cta: 'Test in Simulator',
  },
  {
    title: 'Kernel-Locked File Chain',
    tag: 'ADR-0012 · openat2',
    icon: FolderLock,
    tone: 'text-accent-emerald',
    description:
      'Walks component-by-component from / holding directory FDs open with RESOLVE_NO_SYMLINKS, refusing "..", hard links > 1, and 0o022 write bits.',
    meta: 'Zero filepath.Clean / os.ReadFile shortcuts',
    to: '/architecture',
    cta: 'Inspect Path Walk',
  },
  {
    title: 'Honest Output, Zero Overclaiming',
    tag: 'S20 · ADR-0008',
    icon: ShieldAlert,
    tone: 'text-accent-cyan',
    description:
      'Exit 0 never certifies that a system is secure. Every command explicitly separates what was verified from what remains unchecked.',
    meta: 'Checked vs. Not checked output contract',
    to: '/simulator',
    cta: 'View CLI Output',
  },
  {
    title: 'Redacted Single-Writer Sink',
    tag: 'S11 · 100% Coverage',
    icon: EyeOff,
    tone: 'text-accent-amber',
    description:
      'All stdout/stderr lines flow through output.Sink: stripping ANSI/bidi control chars, masking Bearer/AWS/URL secrets, and capping lines at 1,024 B.',
    meta: 'UTF-8 safe truncation · short-write Exit 1',
    to: '/verification',
    cta: 'Review Package Audit',
  },
] as const;

const DEEP_DIVES = [
  {
    title: 'Trust Architecture',
    subtitle: 'B7 → B1 → B5 Boundaries',
    icon: Layers,
    description:
      'Inspect all 6 execution pipeline stages, interactive openat2 symlink refusal scenarios, and denylisted cloud metadata resolvers.',
    to: '/architecture',
    badge: '6 Pipeline Stages',
  },
  {
    title: 'Config & Exit Simulator',
    subtitle: 'Strict YAML & Exit Codes',
    icon: TerminalSquare,
    description:
      'Step through real M1-A refusal diagnostics, structural YAML resource caps, and the complete deterministic Exit Code Matrix (0–7).',
    to: '/simulator',
    badge: '5 Live Scenarios',
  },
  {
    title: 'Verification & Roadmap',
    subtitle: 'Evidence & Attestation',
    icon: ShieldCheck,
    description:
      'Audit statement coverage across all 7 Go packages, 26.8M+ fuzz runs, zero-network import proofs, and the gated M0 → M10 roadmap.',
    to: '/verification',
    badge: '7 Audited Packages',
  },
] as const;

export function LandingPage() {
  usePageMeta({
    title: 'InfraGuard — Fail-Closed Infrastructure Security Auditor',
    description:
      'InfraGuard is a fail-closed, kernel-verified infrastructure security auditor written in Go. Strict YAML validation, openat2 directory trust, explicit authorization grants, and bounded redaction.',
  });

  const quickCmd = 'env -u SSL_CERT_FILE -u SSL_CERT_DIR -u GODEBUG ./bin/infraguard doctor';

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="bg-security-grid relative pb-16 pt-10 sm:pt-14 lg:pb-20">
        <div className="bg-radial-glow pointer-events-none absolute inset-0" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Editorial Copy */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6"
            >
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-secondary">
                <span className="inline-flex items-center gap-2 font-semibold text-accent-amber">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  {RELEASE_META.milestone}
                </span>
                <span className="text-muted">·</span>
                <span>{RELEASE_META.commit}</span>
                <span className="text-muted">·</span>
                <span>Go {RELEASE_META.goVersion}</span>
                <span className="text-muted">·</span>
                <span>{RELEASE_META.license}</span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-primary sm:text-5xl lg:text-[3.35rem] lg:leading-[1.06]">
                Infrastructure auditing engineered to{' '}
                <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 bg-clip-text text-transparent">
                  fail closed
                </span>
                .
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-secondary sm:text-lg">
                A Linux-hardened security auditor built in Go for DevOps, SRE, and security teams.
                Milestone <strong className="text-primary">M1-A</strong> enforces kernel-locked
                config reads (<code className="text-accent-amber">openat2</code>), strict YAML
                parsing, and bounded redaction—with{' '}
                <span className="font-medium text-primary">
                  zero network or subprocess capability
                </span>
                .
              </p>

              {/* Primary CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/setup"
                  className="btn-primary inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5"
                >
                  <Download className="h-4 w-4" />
                  <span>Setup &amp; Download Binaries</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/architecture"
                  className="surface-card inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-primary transition-all hover:-translate-y-0.5 hover:border-amber-500/45"
                >
                  <Terminal className="h-4 w-4 text-accent-amber" />
                  <span>Explore Architecture</span>
                </Link>
              </div>

              {/* Inline Quick-Copy Command */}
              <div className="code-surface mt-6 flex max-w-xl items-center justify-between gap-3 rounded-xl px-4 py-2.5 shadow-inner">
                <div className="flex min-w-0 items-center gap-2 overflow-x-auto font-mono text-xs text-zinc-200">
                  <span className="select-none text-amber-400">$</span>
                  <code className="whitespace-nowrap">{quickCmd}</code>
                </div>
                <CopyButton text={quickCmd} label="Copy" />
              </div>

              {/* Spec Strip */}
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-accent-emerald" />
                  Linux 5.6+ (amd64 verified)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-accent-emerald" />
                  4.1 MiB standalone binary
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-accent-emerald" />
                  0 govulncheck findings
                </span>
              </div>
            </motion.div>

            {/* Right Interactive Graphic */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="lg:col-span-6"
            >
              <HeroGraphic />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Hairline 2x2 Security Invariants Grid */}
      <section
        className="border-t py-18"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Core Security Invariants"
            eyebrowTone="amber"
            title="Designed around refusal, not permissiveness"
            description="Every input boundary assumes hostile files, tampered environment variables, or accidental operator typos."
          />

          <div
            className="hairline-grid mt-10 grid gap-px overflow-hidden rounded-2xl border md:grid-cols-2"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {INVARIANTS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  to={item.to}
                  className="group flex flex-col justify-between p-6 transition-colors hover:bg-[var(--bg-surface-alt)] sm:p-8"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Icon className={`h-5 w-5 ${item.tone}`} />
                        <span className="font-mono text-xs text-muted">{item.tag}</span>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-amber" />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-primary transition-colors group-hover:text-accent-amber">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-secondary">
                      {item.description}
                    </p>
                  </div>

                  <div
                    className="mt-6 flex items-center justify-between border-t pt-4 font-mono text-[11px]"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="text-muted">{item.meta}</span>
                    <span className="font-semibold text-accent-amber">{item.cta} &rarr;</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Multi-Page Deep Dive Directory */}
      <section className="border-t py-18" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Explore the Platform"
            eyebrowTone="cyan"
            title="Inspect every layer of M1-A"
            description="Dedicated interactive views for InfraGuard's kernel path verification, YAML refusal diagnostics, test evidence, and binary qualification."
          />

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {DEEP_DIVES.map((page) => {
              const Icon = page.icon;
              return (
                <Link
                  key={page.to}
                  to={page.to}
                  className="surface-card group flex flex-col justify-between rounded-2xl p-6 transition-all hover:-translate-y-0.5 hover:border-amber-500/40"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="surface-alt flex h-10 w-10 items-center justify-center rounded-xl text-accent-amber">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="surface-alt rounded-md px-2.5 py-1 font-mono text-[11px] text-secondary">
                        {page.badge}
                      </span>
                    </div>
                    <div className="mt-5 font-mono text-[11px] uppercase tracking-wider text-accent-cyan">
                      {page.subtitle}
                    </div>
                    <h3 className="mt-1 font-display text-xl font-bold text-primary group-hover:text-accent-amber">
                      {page.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-secondary">
                      {page.description}
                    </p>
                  </div>

                  <div className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent-amber">
                    <span>Open {page.title}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Evidence Bar */}
          <div
            className="hairline-grid mt-10 grid gap-px overflow-hidden rounded-2xl border sm:grid-cols-2 lg:grid-cols-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {[
              { label: 'Fuzz Executions', value: '26.8M+', note: 'FuzzParse + FuzzCanonical' },
              { label: 'govulncheck v1.10', value: '0 Vulns', note: '3 direct dependencies' },
              { label: 'Binary Import Audit', value: '0 Sockets', note: 'No net, tls, or os/exec' },
              { label: 'Race-Checked Suite', value: '100% Pass', note: 'Across all 8 Go packages' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-5"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
                  {stat.label}
                </div>
                <div className="tabular-nums mt-1.5 font-display text-2xl font-bold text-primary">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs text-secondary">{stat.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Focused Bottom CTA */}
      <section
        className="border-t py-16"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <div className="font-mono text-xs font-semibold uppercase tracking-widest text-accent-amber">
              Ready to Qualify Your Host
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-primary sm:text-3xl">
              Download M1-A &amp; validate your Linux environment in 60 seconds
            </h2>
            <p className="mt-2 text-sm text-secondary">
              Verify SHA-256 digests, run <code className="text-accent-amber">infraguard doctor</code>,
              and generate a strict-validated YAML config.
            </p>
          </div>
          <Link
            to="/setup"
            className="btn-primary inline-flex shrink-0 items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5"
          >
            <Download className="h-4 w-4" />
            <span>Go to Setup &amp; Downloads</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
