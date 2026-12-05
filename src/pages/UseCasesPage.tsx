import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionHeader } from '../components/ui/SectionHeader';
import { USE_CASES } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

const WHEN_TO_USE = [
  { scenario: 'Before a production release', intended: 'Review declared exposure and supported configurations' },
  { scenario: 'After infrastructure changes', intended: 'Identify newly introduced security weaknesses or unintended exposure' },
  { scenario: 'During infrastructure migration', intended: 'Compare posture before and after migration' },
  { scenario: 'During periodic security reviews', intended: 'Run repeatable, authorized assessments and track unresolved findings' },
  { scenario: 'During cloud or K8s reviews', intended: 'Assess IAM, network, workload, and cluster posture with read-only access' },
  { scenario: 'After remediation or incident', intended: 'Repeat relevant checks to verify whether weaknesses were resolved' },
] as const;

export function UseCasesPage() {
  usePageMeta({
    title: 'Use Cases — InfraGuard',
    description:
      'Planned DevOps, SRE, Cloud, Kubernetes, and Security Research use cases for InfraGuard under explicit authorization boundaries.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Use Cases"
        eyebrow="Engineering & Security Workflows"
        eyebrowTone="cyan"
        title="Intended Workflows Across Teams"
        description="Planned use cases enabled across M2–M9. Current M1-E-R1 capabilities support offline configuration validation, authorization checking, and planning."
        aside={
          <Link
            to="/integrations"
            className="surface-card inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary hover:border-[#43D9B5]/45"
          >
            <span>Explore Candidate Integrations</span>
            <ArrowRight className="h-3.5 w-3.5" />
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
              <div key={uc.role} className="surface-card flex flex-col justify-between rounded-2xl p-6">
                <div>
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-cyan">
                    {uc.scenario}
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold text-primary">{uc.role}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-secondary">{uc.benefit}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="border-t py-16"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Operational Cadence"
            eyebrowTone="cyan"
            title="When to run InfraGuard"
          />

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {WHEN_TO_USE.map((row) => (
              <div
                key={row.scenario}
                className="surface-card flex items-start gap-3 rounded-xl p-5"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald" />
                <div>
                  <div className="font-display text-sm font-bold text-primary">{row.scenario}</div>
                  <div className="mt-1 text-xs text-secondary">{row.intended}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-accent-amber">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>Separate Authorization Categories:</strong> External public assessment never
              grants internal cloud/Kubernetes access or source-repository access—each requires its
              own explicit authorization policy.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
