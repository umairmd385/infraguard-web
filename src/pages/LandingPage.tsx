import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  Layers,
  Lock,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { HeroGraphic } from '../components/HeroGraphic';
import { InfrastructureExplorer } from '../components/InfrastructureExplorer';
import { CopyButton } from '../components/ui/CopyButton';
import { SectionHeader } from '../components/ui/SectionHeader';
import {
  CANDIDATE_INTEGRATIONS,
  FAQ_ITEMS,
  M10_PREVIEW_STATUS,
  MILESTONES,
  PRODUCT_STATUS,
  RELEASE_META,
  USE_CASES,
} from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePortalMode } from '../context/usePortalMode';

const BENEFITS = [
  {
    title: 'Understand external attack surface',
    status: 'Planned (M2 / M3)',
    description:
      'Inspect public DNS, email posture (SPF/DKIM/DMARC), TLS chains, and HTTP security headers under explicit declared scope.',
  },
  {
    title: 'Identify infrastructure weaknesses',
    status: 'Planned (M2 – M9)',
    description:
      'Surface unintended exposure, weak transport security, overly permissive cloud IAM, and privileged Kubernetes workloads.',
  },
  {
    title: 'Reduce fragmented multi-tool work',
    status: 'Foundation Built (M1-B)',
    description:
      'One YAML v1 configuration, one authorization and scope model, and one offline execution plan (`infraguard plan`) instead of separate configs.',
  },
  {
    title: 'Prioritize findings with evidence',
    status: 'Library Built (M1-E-R1)',
    description:
      'Structured severity, confidence, and narrow redacted evidence validation designed to avoid noisy unverified dumps.',
  },
  {
    title: 'Tamper-evident audit records',
    status: 'Library Built (M1-E-R1)',
    description:
      'Hash-chained per-run audit ledger and explicit coverage tracking so partial or cancelled runs never read as complete.',
  },
  {
    title: 'Verify remediation over time',
    status: 'Planned (M6)',
    description:
      'Repeat authorized assessments after fixes to track newly introduced, persistent, and resolved security issues.',
  },
] as const;

const LIFECYCLE_STEPS = [
  { step: '01', label: 'Authorized Scope', state: 'M1-B Accepted' },
  { step: '02', label: 'Authorization Policy', state: 'M1-B Accepted' },
  { step: '03', label: 'Execution Planning', state: 'M1-B (`plan`)' },
  { step: '04', label: 'Native Checks & Adapters', state: 'M2–M4 Planned' },
  { step: '05', label: 'Evidence Validation', state: 'M1-E-R1 Library' },
  { step: '06', label: 'Remediation Guidance', state: 'M5 Planned' },
  { step: '07', label: 'Reassessment', state: 'M6 Planned' },
] as const;

export function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { isM10Preview } = usePortalMode();
  const activeStatus = isM10Preview ? M10_PREVIEW_STATUS : PRODUCT_STATUS;

  usePageMeta({
    title: 'InfraGuard — Security-First Infrastructure Assessment Framework',
    description:
      'Understand your infrastructure. Strengthen its security. A fail-closed, Go-based infrastructure security assessment framework for DevOps, Cloud, SRE, and Security Engineers.',
  });

  const quickCmd = isM10Preview
    ? 'env -u SSL_CERT_FILE -u SSL_CERT_DIR -u GODEBUG ./bin/infraguard run --config "$HOME/infraguard-config/prod.yaml"'
    : 'env -u SSL_CERT_FILE -u SSL_CERT_DIR -u GODEBUG ./bin/infraguard doctor';

  return (
    <div className="relative">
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
              className="min-w-0 lg:col-span-6"
            >
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-secondary">
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-semibold ${
                    isM10Preview
                      ? 'border-[#79B8FF]/45 bg-[#60A5FA]/15 text-accent-cyan'
                      : 'border-[#43D9B5]/35 bg-[#43D9B5]/10 text-accent-emerald'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${isM10Preview ? 'bg-[#79B8FF]' : 'bg-[#43D9B5]'}`}
                  />
                  {activeStatus.currentMilestone}
                </span>
                <span className="surface-alt rounded-full px-3 py-1 text-[11px]">
                  Go {RELEASE_META.goVersion} · {RELEASE_META.license}
                </span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-primary sm:text-5xl lg:text-[3.35rem] lg:leading-[1.06]">
                Understand your infrastructure.{' '}
                <span className="bg-gradient-to-r from-[#43D9B5] to-[#60A5FA] bg-clip-text text-transparent">
                  Strengthen its security
                </span>
                .
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-secondary sm:text-lg">
                A unified, security-first infrastructure assessment framework designed for DevOps,
                Cloud, SRE, and Security Engineers.{' '}
                {isM10Preview ? (
                  <>
                    In <strong className="text-accent-cyan">M10 Roadmap Preview</strong>,{' '}
                    <code className="text-accent-emerald">run</code>,{' '}
                    <code className="text-accent-emerald">diff</code>, and{' '}
                    <code className="text-accent-emerald">verify</code> execute native checks,
                    sandboxed adapters, and AWS/Kubernetes posture modules.
                  </>
                ) : (
                  <>
                    Today&apos;s pre-release delivers{' '}
                    <code className="text-accent-emerald">validate</code>,{' '}
                    <code className="text-accent-emerald">plan</code>, and{' '}
                    <code className="text-accent-emerald">doctor</code> with strict authorization
                    and zero network execution.
                  </>
                )}
              </p>

              {/* CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/architecture"
                  className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5"
                >
                  <Layers className="h-4 w-4" />
                  <span>Explore the framework</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/docs"
                  className="surface-card inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-primary transition-all hover:-translate-y-0.5 hover:border-[#60A5FA]/50"
                >
                  <BookOpen className="h-4 w-4 text-accent-cyan" />
                  <span>Documentation</span>
                </Link>

                <a
                  href={RELEASE_META.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="surface-alt inline-flex items-center gap-1.5 rounded-xl px-4 py-3.5 text-sm font-medium text-secondary transition-colors hover:text-primary"
                >
                  <Terminal className="h-4 w-4 text-accent-cyan" />
                  <span>GitHub</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                </a>
              </div>

              {/* Inline Quick-Copy Command */}
              <div className="code-surface mt-6 flex max-w-xl items-center justify-between gap-3 rounded-xl px-4 py-2.5 shadow-inner">
                <div tabIndex={0} className="flex min-w-0 items-center gap-2 overflow-x-auto font-mono text-xs text-[#E5EDF8]">
                  <span className="select-none text-[#43D9B5]">$</span>
                  <code className="whitespace-nowrap">{quickCmd}</code>
                </div>
                <CopyButton text={quickCmd} label="Copy" />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-accent-emerald" />
                  Linux 5.6+ (openat2 + renameat2)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-accent-emerald" />
                  Explicit scope &amp; grant model
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-accent-emerald" />
                  {activeStatus.capabilities.networkAssessment
                    ? 'NetGuard DNS pinning + M3/M4 sandboxes (M10 Preview)'
                    : 'No network assessment implemented yet'}
                </span>
              </div>
            </motion.div>

            {/* Right Interactive CLI Graphic */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="min-w-0 lg:col-span-6"
            >
              <HeroGraphic />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Product Benefits */}
      <section
        className="border-t py-18"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Why InfraGuard Exists"
            eyebrowTone="emerald"
            title="Built around authorization and verifiable evidence"
            description="Intended benefits of the finished framework paired transparently with what exists today versus what remains gated behind upcoming milestones."
            rightSlot={
              <Link
                to="/features"
                className="surface-card inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:border-[#43D9B5]/45"
              >
                <span>Compare Implemented vs. Planned</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <div
            className="hairline-grid mt-10 grid gap-px overflow-hidden rounded-2xl border md:grid-cols-2 lg:grid-cols-3"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {BENEFITS.map((item) => (
              <div
                key={item.title}
                className="flex flex-col justify-between p-6 transition-transform duration-200 hover:-translate-y-0.5"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <div>
                  <span
                    className={`inline-block rounded-md px-2.5 py-0.5 font-mono text-[10px] font-medium ${
                      isM10Preview
                        ? 'border border-[#43D9B5]/35 bg-[#43D9B5]/12 text-accent-emerald'
                        : 'surface-alt text-accent-cyan'
                    }`}
                  >
                    {isM10Preview ? 'Active in M10 Preview' : item.status}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-primary">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-secondary">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Intended Assessment Lifecycle */}
      <section className="border-t py-18" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="How It Works"
            eyebrowTone="cyan"
            title="Intended assessment lifecycle"
            description="An assessment cannot begin until scope and authorization are validated into an immutable Run handle."
            rightSlot={
              <Link
                to="/playground"
                className="surface-card inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:border-[#43D9B5]/45"
              >
                <span>Try Config Playground</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
            {LIFECYCLE_STEPS.map((s) => (
              <div
                key={s.step}
                className="surface-card flex flex-col justify-between rounded-xl p-4 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <span className="tabular-nums font-mono text-[11px] font-bold text-accent-emerald">
                    {s.step}
                  </span>
                  <div className="mt-2 font-display text-sm font-bold text-primary">{s.label}</div>
                </div>
                <div className="mt-3 font-mono text-[10px] text-muted">
                  {isM10Preview ? 'M10 Active Stage' : s.state}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Infrastructure Assessment Explorer */}
      <InfrastructureExplorer />

      {/* Candidate Integrations + Use Cases Snapshot */}
      <section className="border-t py-18" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Left: Candidate Integrations */}
            <div className="lg:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-mono text-xs font-semibold uppercase tracking-widest text-accent-cyan">
                    Candidate Integrations
                  </div>
                  <h2 className="mt-1.5 font-display text-2xl font-bold text-primary">
                    Planned evaluation ecosystem
                  </h2>
                </div>
                <Link
                  to="/integrations"
                  className="font-mono text-xs font-semibold text-accent-emerald hover:underline"
                >
                  View all &rarr;
                </Link>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-secondary">
                All external tools below are planned evaluation candidates only—no integration is
                currently supported or guaranteed.
              </p>

              <div className="mt-5 space-y-2">
                {CANDIDATE_INTEGRATIONS.slice(0, 6).map((item) => (
                  <div
                    key={item.domain}
                    className="surface-card flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-primary">{item.tools}</span>
                      <span className="mx-2 text-muted">·</span>
                      <span className="text-secondary">{item.domain}</span>
                    </div>
                    <span className="surface-alt shrink-0 rounded px-2 py-0.5 font-mono text-[10px] text-accent-cyan">
                      {item.status} ({item.milestone})
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Use Cases */}
            <div className="lg:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-mono text-xs font-semibold uppercase tracking-widest text-accent-emerald">
                    Who Uses InfraGuard
                  </div>
                  <h2 className="mt-1.5 font-display text-2xl font-bold text-primary">
                    Built for engineering &amp; security teams
                  </h2>
                </div>
                <Link
                  to="/use-cases"
                  className="font-mono text-xs font-semibold text-accent-emerald hover:underline"
                >
                  All use cases &rarr;
                </Link>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-secondary">
                One authorization and scope model spanning pre-release exposure checks, cloud/K8s
                reviews, and controlled security research.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {USE_CASES.slice(0, 4).map((uc) => (
                  <div key={uc.role} className="surface-card rounded-xl p-4">
                    <div className="font-display text-sm font-bold text-primary">{uc.role}</div>
                    <div className="mt-1 font-mono text-[11px] text-accent-cyan">{uc.scenario}</div>
                    <p className="mt-2 text-xs leading-relaxed text-secondary">{uc.benefit}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Roadmap Snapshot */}
      <section
        className="border-t py-18"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Transparent Development Status"
            eyebrowTone="emerald"
            title="Gated milestone roadmap"
            description="Each gate requires threat-model updates, negative security tests, and independent security review before the next opens."
            rightSlot={
              <Link
                to="/roadmap"
                className="surface-card inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:border-[#43D9B5]/45"
              >
                <span>Full Roadmap &amp; Evidence</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {(isM10Preview ? MILESTONES.slice(4, 8) : MILESTONES.slice(0, 4)).map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl border p-5 transition-transform duration-200 hover:-translate-y-0.5 ${
                  isM10Preview || m.status === 'accepted'
                    ? 'border-[#43D9B5]/35 bg-[#43D9B5]/[0.06]'
                    : 'border-[#60A5FA]/50 bg-[#60A5FA]/[0.08]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary">{m.id}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      isM10Preview || m.status === 'accepted'
                        ? 'bg-[#43D9B5]/20 text-accent-emerald'
                        : 'bg-[#60A5FA]/20 text-accent-cyan'
                    }`}
                  >
                    {isM10Preview ? 'M10 Verified (Preview)' : m.statusLabel}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-primary">{m.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-secondary">{m.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="border-t py-18" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Frequently Asked Questions"
            eyebrowTone="cyan"
            title="Scope, readiness & non-goals"
            description="Straight answers aligned with InfraGuard's accepted limitations and design documentation."
          />

          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="surface-card overflow-hidden rounded-2xl">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="font-display text-sm font-semibold text-primary sm:text-base">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-secondary transition-transform ${
                        isOpen ? 'rotate-180 text-accent-emerald' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      className="border-t px-5 py-4 text-sm leading-relaxed text-secondary"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Security & Downloads CTA */}
      <section
        className="border-t py-16"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-accent-emerald">
              <Lock className="h-3.5 w-3.5" />
              <span>Pre-Release Binary Snapshot &amp; Docs</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-primary sm:text-3xl">
              Inspect checksums, try the YAML playground, or read the security model
            </h2>
            <p className="mt-2 text-sm text-secondary">
              Download the verified M1-A Linux snapshot or review the M1-E-R1 architecture and
              known limitations.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/security"
              className="surface-card inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-primary transition-colors hover:border-[#60A5FA]/45"
            >
              <ShieldCheck className="h-4 w-4 text-accent-cyan" />
              <span>Security Model</span>
            </Link>
            <Link
              to="/downloads"
              className="btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5"
            >
              <Download className="h-4 w-4" />
              <span>Downloads &amp; Checksums</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
