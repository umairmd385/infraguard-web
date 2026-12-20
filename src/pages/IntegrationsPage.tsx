import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionHeader } from '../components/ui/SectionHeader';
import { CANDIDATE_INTEGRATIONS } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

type DomainFilter = 'all' | 'sandbox' | 'native';

export function IntegrationsPage() {
  const [domainFilter, setDomainFilter] = useState<DomainFilter>('all');

  usePageMeta({
    title: 'Integrations & Adapters: InfraGuard',
    description:
      'Sandboxed external scanners (digest-pinned manifest.json) alongside native netguard checks and offline AWS, Kubernetes, and host JSON snapshot modules.',
  });

  const rows = CANDIDATE_INTEGRATIONS.filter((row) => {
    if (domainFilter === 'sandbox') return row.status === 'Sandbox wired · manifest pinned';
    if (domainFilter === 'native') return row.status === 'Native / offline snapshot active';
    return true;
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Integrations"
        eyebrow="Adapters & Snapshot Modules"
        eyebrowTone="cyan"
        title="Sandboxed Scanners & Snapshot Modules"
        description="Optional external scanners run in isolated Linux namespaces gated by manifest SHA-256 hashes, while cloud, cluster, and host modules inspect offline JSON snapshots."
        aside={
          <Link
            to="/architecture"
            className="surface-card inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary hover:border-accent/45 active:scale-[0.97]"
          >
            <span>Inspect Sandbox Boundary</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-warn/35 bg-warn/10 px-5 py-4 text-xs leading-relaxed text-accent-amber">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <strong>Binary Manifest Verification (`entries: []` by default):</strong> External
              scanner adapters (`subfinder`, `amass`, `nmap`, `httpx`, `nuclei`, `gitleaks`) are
              wired into the M3-S/M4-S/R1-R3 sandbox pipeline, but{' '}
              <code className="text-primary">internal/sandbox/manifest.json</code> ships empty by
              default. Unverified binaries on <code className="text-primary">$PATH</code> are never
              executed automatically.
            </div>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: `All (${CANDIDATE_INTEGRATIONS.length})` },
                { id: 'sandbox', label: 'Sandboxed External Tools (Manifest Pinned)' },
                { id: 'native', label: 'Native & Offline JSON Snapshots' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={domainFilter === f.id}
                onClick={() => setDomainFilter(f.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs transition-colors active:scale-[0.97] ${
                  domainFilter === f.id
                    ? 'border-accent/45 bg-accent/15 font-semibold text-accent-emerald'
                    : 'surface-card text-secondary hover:text-primary'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="surface-card overflow-hidden rounded-2xl">
            <div tabIndex={0} className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-rule text-muted">
                    <th className="px-5 py-3.5 font-medium">Security domain</th>
                    <th className="px-5 py-3.5 font-medium">Tool or module</th>
                    <th className="px-5 py-3.5 font-medium">Milestone</th>
                    <th className="px-5 py-3.5 font-medium">Posture</th>
                    <th className="px-5 py-3.5 font-medium">Containment &amp; policy notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {rows.map((row) => {
                    const isNative = row.status === 'Native / offline snapshot active';
                    return (
                      <tr key={row.domain} className="align-top">
                        <td className="px-5 py-4 font-medium text-primary">{row.domain}</td>
                        <td className="px-5 py-4 font-mono font-semibold text-accent-emerald">
                          {row.tools}
                        </td>
                        <td className="px-5 py-4 font-mono text-secondary">{row.milestone}</td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              isNative
                                ? 'border border-accent/35 bg-accent/12 text-accent-emerald'
                                : 'border border-cloud/35 bg-cloud/10 text-accent-cyan'
                            }`}
                          >
                            {isNative && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                            <span>{row.status}</span>
                          </span>
                        </td>
                        <td className="px-5 py-4 text-secondary">{row.notes}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-12">
            <SectionHeader
              eyebrow="ADR-0003 Containment Principle"
              eyebrowTone="emerald"
              title="How external scanners stay contained"
              description="External tools execute strictly behind Linux namespaces, capability drops, manifest SHA-256 checks, and egress proxy filtering."
            />
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                {
                  title: 'M3-S Passive & Offline Sandbox',
                  body: 'Isolates passive discovery and repository secret scanners in unprivileged user/mount/network namespaces with proxy-only egress or zero network.',
                },
                {
                  title: 'M4-S + R1 Active Containment',
                  body: 'Constrains active probes via explicit port allowlists, egress proxy destination validation, and packet-rate limits backed by native CLI output parsers.',
                },
                {
                  title: 'Normalized Evidence Only',
                  body: 'Raw tool output is filtered, secret-masked, checked for prompt-injection text, and validated against narrow schemas before persistence.',
                },
              ].map((card) => (
                <div key={card.title} className="surface-card cut-panel p-5">
                  <div className="flex items-center gap-2 font-display text-base font-bold text-primary">
                    <ShieldCheck className="h-4 w-4 text-accent-emerald" aria-hidden="true" />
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
