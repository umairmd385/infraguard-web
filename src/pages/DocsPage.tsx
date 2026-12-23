import { CodeWindow, YamlCodeBlock } from '../components/ui/CodeWindow';
import { PageHeader } from '../components/ui/PageHeader';
import { COMMANDS, EXIT_CODES, RELEASE_META } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

const SECTIONS = [
  ['start', 'First run'],
  ['targets', 'More targets'],
  ['scan', 'Web scan'],
  ['commands', 'Commands'],
  ['config', 'Configuration'],
  ['exit-codes', 'Exit codes'],
  ['uninstall', 'Uninstall'],
] as const;

const FIRST_RUN =
  'infraguard init                    # creates ./infraguard-workspace/, including run.sh\n./infraguard-workspace/run.sh      # runs the script just created';

const TARGETS = `# Domains
infraguard init --dir ~/ig-web --domain example.com --web-domain api.example.com

# Cluster and AWS account: needs an approval you already have
infraguard init --dir ~/ig-prod --cluster my-cluster --account 123456789012 \\
  --approval-document ./ticket.pdf --approved-by "Name, role" --reference CHG-1 --valid-days 30

# Or let a read-only script suggest the command
infraguard discover-script | bash`;

const SCAN = `# 1. InfraGuard and the Nuclei it runs, checked by SHA-256 (uses sudo)
curl -fsSL https://raw.githubusercontent.com/umairmd385/infraguard/main/scripts/install.sh | bash -s -- --with-nuclei

# 2. A workspace for one host; nothing is contacted
infraguard init --scan-domain app.example.com --cidr ADDRESS/32 --provider-terms-acknowledged \\
  --approval-document ./approval.pdf --approved-by "Name, role" --reference TICKET --valid-days 7

# 3. For a public address, first add the DNS TXT record init printed
./infraguard-workspace/run.sh`;

const UNINSTALL = `curl -fsSL https://raw.githubusercontent.com/umairmd385/infraguard/main/scripts/uninstall.sh | bash

# Also delete workspaces in your home folder and the example config (cannot be undone)
curl -fsSL https://raw.githubusercontent.com/umairmd385/infraguard/main/scripts/uninstall.sh | bash -s -- --purge`;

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
              snapshot, audits it and prints where the reports are. Each project folder gets its own workspace; where
              another user could change that folder, <code>init</code> keeps it under <code>~/infraguard-workspaces</code> and says so.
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

          <section id="scan" className="scroll-mt-24">
            <h2 className={H2}>Web scan, experimental</h2>
            <p className="mt-2 text-sm text-secondary">
              Looks for exposed files such as <code>.git</code> and <code>.env</code>, debug endpoints and published API
              files, using Nuclei with 13 read-only templates. Linux amd64 and HTTPS only, with no independent security
              review. Only scan systems you are authorized to test. <code>--provider-terms-acknowledged</code> is your
              statement that your hosting provider allows this testing; leave it out on a private network.
            </p>
            <Block title="Install, set up, scan" text={SCAN} />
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

          <section id="uninstall" className="scroll-mt-24">
            <h2 className={H2}>Uninstall</h2>
            <p className="mt-2 text-sm text-secondary">
              Removes the binary and keeps your workspaces, which hold reports and audit logs.{' '}
              <code>infraguard uninstall</code> removes the binary too.
            </p>
            <Block title="Uninstall" text={UNINSTALL} />
          </section>
        </div>
      </div>
    </div>
  );
}
