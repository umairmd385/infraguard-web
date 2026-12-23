import { CodeWindow, YamlCodeBlock } from '../components/ui/CodeWindow';
import { PageHeader } from '../components/ui/PageHeader';
import { COMMANDS, EXIT_CODES, RELEASE_META } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

const SECTIONS = [
  ['start', 'First run'],
  ['targets', 'More targets'],
  ['commands', 'Commands'],
  ['config', 'Configuration'],
  ['exit-codes', 'Exit codes'],
] as const;

const FIRST_RUN =
  'infraguard init                    # creates ~/infraguard-workspace/, including run.sh\n~/infraguard-workspace/run.sh      # runs the script just created';

const TARGETS = `# Domains
infraguard init --dir ~/ig-web --domain example.com --web-domain api.example.com

# Cluster and AWS account: needs an approval you already have
infraguard init --dir ~/ig-prod --cluster my-cluster --account 123456789012 \\
  --approval-document ./ticket.pdf --approved-by "Name, role" --reference CHG-1 --valid-days 30

# Or let a read-only script suggest the command
infraguard discover-script | bash`;

const EXAMPLE_YAML = `version: 1
project:
  name: example-audit
  environment: production
scope:
  domains:
    - example.com
assessment:
  activity: baseline
  network: public
  modules: [dns, email, tls, http]`;

function Block({ title, text }: { title: string; text: string }) {
  return (
    <CodeWindow className="mt-4" title={title} copyText={text}>
      <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-terminal-ink">
        <code>{text}</code>
      </pre>
    </CodeWindow>
  );
}

const H2 = 'font-display text-2xl font-bold text-primary';

export function DocsPage() {
  usePageMeta({
    title: 'Documentation: InfraGuard',
    description: 'Set up a workspace, add targets, and look up InfraGuard commands, configuration and exit codes.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Docs"
        title="Documentation"
        description="The short version. The full specifications are in the repository."
      />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
        <aside className="min-w-0 lg:col-span-3">
          <nav aria-label="Documentation sections" className="sticky top-24 flex flex-col border-t-2 border-rule pt-2">
            {SECTIONS.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="py-2 text-sm font-medium text-secondary hover:text-primary">
                {label}
              </a>
            ))}
            <a href={`${RELEASE_META.repoUrl}/tree/main/docs`} className="py-2 text-sm font-medium text-secondary hover:text-primary">
              Full docs on GitHub
            </a>
          </nav>
        </aside>

        <div className="min-w-0 space-y-14 lg:col-span-9">
          <section id="start" className="scroll-mt-24">
            <h2 className={H2}>First run</h2>
            <p className="mt-2 text-sm text-secondary">
              <code>init</code> works offline and never overwrites a file. <code>run.sh</code> collects a fresh
              snapshot, audits it and prints where the reports are.
            </p>
            <Block title="Check this machine" text={FIRST_RUN} />
          </section>

          <section id="targets" className="scroll-mt-24">
            <h2 className={H2}>More targets</h2>
            <p className="mt-2 text-sm text-secondary">
              <code>init</code> does not add to an existing workspace, so use a new <code>--dir</code>. Only name
              systems you own or are authorized to assess. InfraGuard records your approval; it never creates one.
            </p>
            <Block title="Domains, cluster and account" text={TARGETS} />
          </section>

          <section id="commands" className="scroll-mt-24">
            <h2 className={H2}>Commands</h2>
            <dl className="mt-4 divide-y divide-rule border-t-2 border-rule">
              {COMMANDS.map(([name, desc]) => (
                <div key={name} className="grid gap-1 py-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
                  <dt><code className="font-mono text-sm font-semibold text-primary">{name}</code></dt>
                  <dd className="text-sm text-secondary">{desc}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="config" className="scroll-mt-24">
            <h2 className={H2}>Configuration</h2>
            <p className="mt-2 text-sm text-secondary">
              One strict YAML document with file mode <code>0600</code>. Unknown keys are errors. Private, AWS
              and Kubernetes runs also need a grants file.
            </p>
            <CodeWindow className="mt-4" title="example.yaml" copyText={EXAMPLE_YAML}>
              <YamlCodeBlock yaml={EXAMPLE_YAML} keyPrefix="docs-example" />
            </CodeWindow>
          </section>

          <section id="exit-codes" className="scroll-mt-24">
            <h2 className={H2}>Exit codes</h2>
            <dl className="mt-4 divide-y divide-rule border-t-2 border-rule">
              {EXIT_CODES.map(([code, meaning]) => (
                <div key={code} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-2 py-2.5">
                  <dt><code className="font-mono text-sm font-semibold text-primary">{code}</code></dt>
                  <dd className="text-sm text-secondary">{meaning}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
