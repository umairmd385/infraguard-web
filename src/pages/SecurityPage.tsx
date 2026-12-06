import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionHeader } from '../components/ui/SectionHeader';
import { AUTHZ_MATRIX } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

const SECURITY_PRINCIPLES = [
  {
    title: 'Authorization Is Separate from Configuration',
    body: 'Valid YAML grants zero permission to contact private or active targets. Private baseline checks require an explicit grant record, time window, and approval document SHA-256.',
  },
  {
    title: 'Immutable Per-Run Binding (`authz.Run`)',
    body: 'Every run opens an immutable Run handle (`authz.Open`) re-checking clock, expiry, and SHA-256 digests. A grant revocation, file edit, or clock rollback cancels running checks permanently.',
  },
  {
    title: 'Tamper-Evident Hash-Chained Audit Ledger',
    body: 'Within its documented threat model, the M1-E-R1 ledger detects partial post-run modification. It cannot stop a full rewrite by an attacker who controls storage until external anchoring (M10).',
  },
  {
    title: 'Narrow Evidence & Bounded Redaction',
    body: 'Evidence validation accepts named structured fields only (no raw response body dumps) and applies pattern/field-name redaction before persistence. Pattern-based redaction is a second layer and can miss unlabelled secrets.',
  },
] as const;

const DESIGN_LIMITATIONS = [
  'Authorization is attested, not proven: a false declaration or forged approval document passes offline schema/digest checks.',
  'DNS results rely on the configured or system resolver with no local DNSSEC validation; IP pinning is not domain ownership.',
  'Only `baseline` activity can be authorized today (`validate`, `plan`). Active, passive, repository, AWS, and Kubernetes authorization remain unimplemented.',
  'Storage and audit ledger libraries (M1-E-R1) are not yet wired into any CLI command (pending M1-D).',
  'Crash qualification (process-kill) was tested on `ext4`; `ext2` and `ext3` share the filesystem magic check but are not independently crash-qualified.',
  'Go runtime fatal traces bypass `output.Sink` redaction and may exit 2.',
] as const;

export function SecurityPage() {
  usePageMeta({
    title: 'Security & Threat Model — InfraGuard',
    description:
      'InfraGuard authorization vs. configuration model, execution binding, audit ledger threat model, known limitations, and vulnerability reporting policy.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Security"
        eyebrow="Authorization, Threat Model & Limits"
        eyebrowTone="emerald"
        title="Why Trust InfraGuard—and Its Exact Limits"
        description="Honest threat-model boundaries: what InfraGuard enforces by construction, and what it explicitly does not solve."
        aside={
          <Link
            to="/architecture"
            className="surface-card inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary hover:border-[#43D9B5]/45"
          >
            <span>Inspect Trust Pipeline</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      {/* Core Security Pillars */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-2">
            {SECURITY_PRINCIPLES.map((p) => (
              <div key={p.title} className="surface-card rounded-2xl p-6">
                <div className="flex items-center gap-2.5 font-display text-lg font-bold text-primary">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-accent-emerald" />
                  <span>{p.title}</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-secondary">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Authorization Matrix */}
      <section
        className="border-t py-16"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="AUTHORIZATION-MODEL"
            eyebrowTone="cyan"
            title="Activity & Network Authorization Matrix"
            description="A configuration without the authorization required for its activity and network refuses to run."
          />

          <div className="surface-card mt-8 overflow-hidden rounded-2xl">
            <div tabIndex={0} className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className="border-b font-mono text-muted"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <th className="px-5 py-3.5">Activity</th>
                    <th className="px-5 py-3.5">Network</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Authorization Requirement</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {AUTHZ_MATRIX.map((row) => (
                    <tr key={`${row.activity}-${row.network}`} className="align-top">
                      <td className="px-5 py-3.5 font-semibold text-primary">{row.activity}</td>
                      <td className="px-5 py-3.5 font-mono text-secondary">{row.network}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium ${
                            row.state.startsWith('Implemented')
                              ? 'bg-[#43D9B5]/15 text-accent-emerald'
                              : 'surface-alt text-accent-cyan'
                          }`}
                        >
                          {row.state}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-secondary">{row.requirement}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Known Limitations & Vulnerability Reporting */}
      <section className="border-t py-16" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeader
                eyebrow="docs/LIMITATIONS.md"
                eyebrowTone="amber"
                title="Documented Limitations & Unresolved Risks"
                description="Explicit constraints recorded across M0, M1-A, M1-B, and M1-E."
              />
              <ul className="mt-6 space-y-3">
                {DESIGN_LIMITATIONS.map((lim) => (
                  <li
                    key={lim}
                    className="surface-card flex items-start gap-3 rounded-xl px-4 py-3 text-xs leading-relaxed text-secondary"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent-amber" />
                    <span>{lim}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="surface-card rounded-2xl p-6">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent-rose">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Vulnerability Disclosure (SECURITY.md)</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold text-primary">
                  Pre-Publication Security Policy
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-secondary">
                  InfraGuard is in pre-release development with no released or supported software
                  yet. GitHub private vulnerability reporting (Decision O-2) will be enabled before
                  public release.
                </p>

                <div className="surface-alt mt-4 space-y-2 rounded-xl p-4 text-xs text-secondary">
                  <div className="flex items-center gap-2 font-semibold text-primary">
                    <Lock className="h-3.5 w-3.5 text-accent-amber" />
                    <span>Disclosure Rules</span>
                  </div>
                  <p>
                    Do not disclose vulnerabilities in public GitHub issues, and never include real
                    third-party data or live secrets.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
