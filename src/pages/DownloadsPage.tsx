import { CodeWindow } from '../components/ui/CodeWindow';
import { PageHeader } from '../components/ui/PageHeader';
import { RELEASE_META } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

const METHODS = [
  {
    title: 'One line',
    body: 'Downloads the newest release, checks its SHA-256 and installs into ~/.local/bin. No Go needed.',
    command: 'curl -fsSL https://raw.githubusercontent.com/umairmd385/infraguard/main/scripts/install.sh | bash',
  },
  {
    title: 'With Go',
    body: `Builds the current main branch with Go ${RELEASE_META.goVersion}. Add Go’s bin directory to your PATH if it is not there.`,
    command: `go install ${RELEASE_META.modulePath}/cmd/infraguard@latest`,
  },
  {
    title: 'From a clone',
    body: 'Needs Go. Builds into ~/.local/bin, runs doctor and writes a private example config.',
    command: `git clone ${RELEASE_META.repoUrl}.git\ncd infraguard\nbash scripts/install.sh`,
  },
  {
    title: 'In Docker',
    body: 'For trying it out. To audit in a container, mount an ext4 volume for reports.',
    command: `git clone ${RELEASE_META.repoUrl}.git\ncd infraguard\ndocker build -t infraguard .\ndocker run --rm infraguard doctor`,
  },
  {
    title: 'Check this machine',
    body: 'Creates a workspace and runs a first audit of the host. Needs python3.',
    command:
      'infraguard init                    # creates ~/infraguard-workspace/, including run.sh\n~/infraguard-workspace/run.sh      # runs the script just created',
  },
];

export function DownloadsPage() {
  usePageMeta({
    title: 'Install: InfraGuard',
    description: 'Install InfraGuard with Go, from a clone or in Docker, then run your first check.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Install"
        title="Install InfraGuard"
        description="Releases are pre-v1.0 and not yet signed. You can also build from source."
      />
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        <section>
          <h2 className="font-display text-2xl font-bold text-primary">Requirements</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-secondary">
            <li>Linux 5.6 or later, amd64 or arm64. On Windows, use WSL2.</li>
            <li>An ext2, ext3 or ext4 filesystem for reports.</li>
            <li>No platform is formally qualified yet. arm64 is tested in CI but has had no real-world use.</li>
          </ul>
        </section>
        {METHODS.map((m) => (
          <section key={m.title}>
            <h2 className="font-display text-2xl font-bold text-primary">{m.title}</h2>
            <p className="mt-2 text-sm text-secondary">{m.body}</p>
            <CodeWindow className="mt-4" title={m.title} copyText={m.command}>
              <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-terminal-ink">
                <code>{m.command}</code>
              </pre>
            </CodeWindow>
          </section>
        ))}
      </div>
    </div>
  );
}
