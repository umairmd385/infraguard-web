import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { CHANGELOG_ENTRIES } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

export function ChangelogPage() {
  usePageMeta({
    title: 'Changelog: InfraGuard',
    description:
      'Milestone engineering progression for InfraGuard from M0 architecture through M1–M10, R1–R3 containment fixes, and AI-era defense features.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Changelog"
        eyebrow="Milestone & Remediation History"
        eyebrowTone="cyan"
        title="Implementation Changelog"
        description="Complete milestone progression on main spanning M0 architecture, netguard containment, offline snapshots, cross-layer correlation, CycloneDX 1.5 SBOM, and ig-anchor-1 verification."
        aside={
          <Link
            to="/roadmap"
            className="surface-card inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary hover:border-accent/45 active:scale-[0.97]"
          >
            <span>View Full Roadmap</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            {CHANGELOG_ENTRIES.map((entry, idx) => {
              const isLatest = idx === 0;
              return (
                <article key={entry.milestone} className="surface-card cut-panel p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-sm font-bold text-primary">
                      {entry.milestone}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        isLatest
                          ? 'border border-warn/40 bg-warn/12 text-accent-amber'
                          : 'border border-accent/35 bg-accent/12 text-accent-emerald'
                      }`}
                    >
                      {isLatest ? (
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {entry.status}
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-xl font-bold text-primary">
                    {entry.title}
                  </h2>

                  <ul className="mt-4 space-y-2.5">
                    {entry.items.map((item) => (
                      <li
                        key={item}
                        className="surface-alt rounded-xl px-4 py-2.5 text-xs leading-relaxed text-secondary"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
