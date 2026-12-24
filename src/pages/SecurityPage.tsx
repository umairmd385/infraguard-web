import { PageHeader } from '../components/ui/PageHeader';
import { AUTHZ_MATRIX, RELEASE_META } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

const PRINCIPLES = [
  ['A configuration is not permission', 'Private, AWS and Kubernetes runs need a time-limited grant that matches your approval document by SHA-256.'],
  ['Grants are watched during the run', 'Expiry, revocation, a changed file or a clock that goes backwards stops the run.'],
  ['One guarded way out', 'Native checks use one network layer that pins DNS answers, blocks cloud metadata addresses and limits rates.'],
  ['Results you can check later', 'The audit log is hash chained. Keep an anchor receipt off the machine to detect a full rewrite.'],
] as const;

const LIMITS = [
  'Authorization is declared, not proven. A false declaration or a forged approval document passes.',
  'Rate limits apply to each run. Two runs against the same host add up.',
  'The only external scanner is Nuclei, for an experimental web check on amd64. Port scanning, ZAP and repository secret checks do not run.',
  'AWS, Kubernetes and host checks read exported snapshots. A missing or stale snapshot is not a pass.',
  'The newest features have not been tried against a real cluster or AWS account.',
  'Independent security review, power-loss tests and formal platform qualification are still open.',
];

const H2 = 'font-display text-2xl font-bold text-primary';

export function SecurityPage() {
  usePageMeta({
    title: 'Security: InfraGuard',
    description: 'What InfraGuard enforces, what it needs from you before it runs, and what is still open.',
  });

  return (
    <div>
      <PageHeader breadcrumb="Security" title="What it enforces and where it stops" description="Read the limits before you rely on a result." />
      <div className="mx-auto max-w-5xl space-y-14 px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
          {PRINCIPLES.map(([title, body]) => (
            <div key={title} className="min-w-0 border-t-2 border-rule pt-4">
              <h2 className="font-display text-lg font-bold text-primary">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-secondary">{body}</p>
            </div>
          ))}
        </div>

        <section>
          <h2 className={H2}>What each target needs</h2>
          <div tabIndex={0} className="mt-4 overflow-x-auto">
            <table className="w-full border-t-2 border-rule text-left text-sm">
              <thead>
                <tr className="border-b border-rule text-muted">
                  <th scope="col" className="py-3 pr-4 font-medium">Target</th>
                  <th scope="col" className="py-3 pr-4 font-medium">What it needs from you</th>
                  <th scope="col" className="py-3 font-medium">Today</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {AUTHZ_MATRIX.map(([target, needs, state]) => (
                  <tr key={target} className="align-top">
                    <th scope="row" className="py-3 pr-4 font-semibold text-primary">{target}</th>
                    <td className="py-3 pr-4 text-secondary">{needs}</td>
                    <td className="py-3 text-secondary">{state}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className={H2}>Known limits</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-secondary">
            {LIMITS.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm">
            <a className="font-semibold text-primary underline" href={`${RELEASE_META.repoUrl}/blob/main/docs/reference/LIMITATIONS.md`}>
              All limitations on GitHub
            </a>
          </p>
        </section>

        <section>
          <h2 className={H2}>Report a vulnerability</h2>
          <p className="mt-2 text-sm text-secondary">
            Follow{' '}
            <a className="font-semibold text-primary underline" href={`${RELEASE_META.repoUrl}/blob/main/SECURITY.md`}>
              SECURITY.md
            </a>
            . Do not open a public issue, and never include live secrets.
          </p>
        </section>
      </div>
    </div>
  );
}
