import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionHeader } from '../components/ui/SectionHeader';
import { CANDIDATE_INTEGRATIONS } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

export function IntegrationsPage() {
  usePageMeta({
    title: 'Candidate Integrations — InfraGuard',
    description:
      'Planned evaluation candidates and native cloud/Kubernetes modules for InfraGuard. None are currently supported or guaranteed.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Integrations"
        eyebrow="Planned Evaluation Candidates"
        eyebrowTone="cyan"
        title="Candidate Integrations & Native Modules"
        description="Optional external scanners under evaluation alongside planned native cloud, Kubernetes, and host assessment modules."
        aside={
          <Link
            to="/architecture"
            className="surface-card inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary hover:border-[#43D9B5]/45"
          >
            <span>Inspect Sandbox Boundary</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-400/10 px-5 py-4 text-xs leading-relaxed text-accent-amber">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <strong>No Supported External Integrations Today:</strong> Every external tool listed
              below is a planned evaluation candidate only. None of this qualification work has
              started, and listing a tool does not imply endorsement, partnership, or guaranteed
              inclusion.
            </div>
          </div>

          <div className="surface-card overflow-hidden rounded-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className="border-b font-mono text-muted"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <th className="px-5 py-3.5">Security Domain</th>
                    <th className="px-5 py-3.5">Candidate / Module</th>
                    <th className="px-5 py-3.5">Target Gate</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Qualification Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {CANDIDATE_INTEGRATIONS.map((row) => (
                    <tr key={row.domain} className="align-top">
                      <td className="px-5 py-4 font-medium text-primary">{row.domain}</td>
                      <td className="px-5 py-4 font-mono font-semibold text-accent-emerald">
                        {row.tools}
                      </td>
                      <td className="px-5 py-4 font-mono text-secondary">{row.milestone}</td>
                      <td className="px-5 py-4">
                        <span className="surface-alt inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium text-accent-cyan">
                          {row.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-secondary">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-12">
            <SectionHeader
              eyebrow="ADR-0003 Containment Principle"
              eyebrowTone="emerald"
              title="Why external scanners require separate qualification"
              description="An external binary does not inherit InfraGuard's native `netguard` guarantees merely because both exist in the same framework."
            />
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                {
                  title: 'M3-S Passive & Offline Sandbox',
                  body: 'Must qualify Linux sandboxing (namespaces, seccomp, filesystem constraints) for passive and repository tools before M3 adapters start.',
                },
                {
                  title: 'M4-S Active Containment',
                  body: 'Must independently prove address, port, and packet-rate containment for active scanners before any active adapter runs.',
                },
                {
                  title: 'Normalized Evidence Only',
                  body: 'Raw tool output is filtered, redacted, and validated against narrow evidence schemas rather than blindly trusted.',
                },
              ].map((card) => (
                <div key={card.title} className="surface-card rounded-2xl p-5">
                  <div className="flex items-center gap-2 font-display text-base font-bold text-primary">
                    <ShieldCheck className="h-4 w-4 text-accent-emerald" />
                    <span>{card.title}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-secondary">{card.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
