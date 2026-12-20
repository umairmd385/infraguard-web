import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionHeader } from '../components/ui/SectionHeader';
import { USE_CASES } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

const WHEN_TO_USE = [
  { scenario: 'Before a production release', intended: 'Validate scope, audit edge exposure, and enforce CI fail_on gates' },
  { scenario: 'After infrastructure or IaC changes', intended: 'Compare previous vs current reports with conservative diff to catch regressions' },
  { scenario: 'During cross-layer security reviews', intended: 'Correlate edge, secrets, AWS, K8s, and host reports to rank single chokepoint fixes' },
  { scenario: 'During cloud or K8s snapshot reviews', intended: 'Inspect offline JSON snapshots with max_snapshot_age freshness checks and exposed AI/vector port detection' },
  { scenario: 'After remediation or incident', intended: 'Re-run audits and verify resolved vs persistent findings cleanly with history' },
  { scenario: 'During audit compliance handoffs', intended: 'Export off-host ig-anchor-1 ledger proofs and CycloneDX 1.5 SBOMs' },
] as const;

export function UseCasesPage() {
  usePageMeta({
    title: 'Use Cases: InfraGuard',
    description:
      'DevOps, SRE, Cloud, Kubernetes, and Security workflows across edge checks, offline snapshots, cross-layer chokepoints, and anchored ledgers.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Use Cases"
        eyebrow="Engineering & Security Workflows"
        eyebrowTone="cyan"
        title="Workflows Across Engineering & Security Teams"
        description="Use one YAML contract to run native netguard baseline checks, inspect offline cloud and cluster snapshots, correlate multi-hop chains, and prove remediation."
        aside={
          <Link
            to="/integrations"
            className="surface-card inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary hover:border-accent/45 active:scale-[0.97]"
          >
            <span>Inspect Scanner &amp; Snapshot Adapters</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Team Roles"
            eyebrowTone="emerald"
            title="Who InfraGuard is built for"
          />

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {USE_CASES.map((uc) => (
              <div key={uc.role} className="surface-card cut-panel flex flex-col justify-between p-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-primary">{uc.role}</h2>
                  <div className="mt-1 text-xs font-medium text-accent-cyan">
                    {uc.scenario}
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-secondary">{uc.benefit}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-rule bg-paper-3 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader title="When to run InfraGuard" />

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {WHEN_TO_USE.map((row) => (
              <div
                key={row.scenario}
                className="surface-card flex items-start gap-3 rounded-xl p-5"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald" aria-hidden="true" />
                <div>
                  <div className="font-display text-sm font-bold text-primary">{row.scenario}</div>
                  <div className="mt-1 text-xs text-secondary">{row.intended}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-start gap-2.5 rounded-xl border border-warn/30 bg-warn/10 px-4 py-3 text-xs text-accent-amber">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Separate authorization categories:</strong> External public assessment never
              grants internal cloud/Kubernetes access or source-repository access; each requires its
              own explicit authorization policy.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
