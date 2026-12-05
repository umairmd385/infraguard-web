import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { CHANGELOG_ENTRIES } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

export function ChangelogPage() {
  usePageMeta({
    title: 'Changelog — InfraGuard',
    description:
      'Verified milestone implementation progression for InfraGuard from M0 architecture through M1-A, M1-B, and M1-E-R1.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Changelog"
        eyebrow="Verified Gate Progression"
        eyebrowTone="cyan"
        title="Implementation Changelog"
        description="Milestone-by-milestone engineering changes derived from InfraGuard's accepted architecture and status documentation."
        aside={
          <Link
            to="/roadmap"
            className="surface-card inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary hover:border-[#43D9B5]/45"
          >
            <span>View Full Roadmap</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <section className="py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            {CHANGELOG_ENTRIES.map((entry) => {
              const isCurrent = entry.milestone === 'M1-E-R1';
              return (
                <article key={entry.milestone} className="surface-card rounded-2xl p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-sm font-bold text-primary">
                      {entry.milestone}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                        isCurrent
                          ? 'border border-[#60A5FA]/40 bg-[#60A5FA]/12 text-accent-cyan'
                          : 'border border-[#43D9B5]/35 bg-[#43D9B5]/12 text-accent-emerald'
                      }`}
                    >
                      {isCurrent ? (
                        <Clock className="h-3.5 w-3.5" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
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
