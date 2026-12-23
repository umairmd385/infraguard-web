import { PageHeader } from '../components/ui/PageHeader';
import { CHANGELOG_ENTRIES } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

export function ChangelogPage() {
  usePageMeta({
    title: 'Changelog: InfraGuard',
    description: 'What changed in InfraGuard. No release is tagged yet; these changes are on main.',
  });

  return (
    <div>
      <PageHeader breadcrumb="Changelog" title="Changelog" description="No release is tagged yet. These changes are on main." />
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        {CHANGELOG_ENTRIES.map((entry) => (
          <article key={entry.date} className="border-t-2 border-rule pt-5">
            <h2 className="font-display text-2xl font-bold text-primary">{entry.title}</h2>
            <p className="mt-1 text-sm text-muted">{entry.date}</p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-secondary">
              {entry.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
