/** Facts shown on the site. Check them against the InfraGuard repository before editing. */
export const RELEASE_META = {
  repoUrl: 'https://github.com/umairmd385/infraguard',
  modulePath: 'github.com/umairmd385/infraguard',
  goVersion: '1.27.5',
  license: 'Apache-2.0',
  stage: 'pre-v1.0',
} as const;

export const COMMANDS = [
  ['init', 'Create a private workspace: configuration, collectors and a run.sh that audits.'],
  ['discover-script', 'Print a read-only script that suggests an init command for your setup.'],
  ['validate', 'Check configuration, scope and grants offline.'],
  ['plan', 'List targets, checks, limits and blockers. Nothing is contacted.'],
  ['audit', 'Run the authorized checks and write the report and hash-chained log.'],
  ['report', 'Render a report as an HTML playbook or SARIF 2.1.0.'],
  ['correlate', 'Link findings across reports and point at the fix that breaks a chain.'],
  ['diff', 'Compare two runs without clearing findings after an incomplete one.'],
  ['history', 'Verify and list past runs.'],
  ['anchor', 'Export or verify a receipt to keep off the machine.'],
  ['sbom', 'Print a CycloneDX 1.5 SBOM and check licenses.'],
  ['doctor', 'Check the host and the digests of any declared scanner binaries.'],
  ['uninstall', 'Remove the binary. Workspaces and reports are kept.'],
  ['version', 'Print the build and report schema version.'],
  ['help', 'Show flags for any command.'],
] as const;

export const EXIT_CODES = [
  [0, 'Finished, with nothing at or above fail_on. This does not mean secure.'],
  [1, 'Internal error.'],
  [2, 'Invalid configuration or usage.'],
  [3, 'Authorization refused.'],
  [4, 'Incomplete: something was not assessed.'],
  [5, 'Findings at or above fail_on.'],
  [6, 'Host requirement not met.'],
  [7, 'Too few conclusive checks.'],
] as const;

export const AUTHZ_MATRIX = [
  ['Public domains', 'Your declared scope', 'Works'],
  ['This Linux or Docker host', 'Your declared scope', 'Works'],
  ['Private network hosts', 'A grant with your approval document', 'Works'],
  ['AWS account snapshot', 'A grant with your approval document', 'Works'],
  ['Kubernetes cluster snapshot', 'A grant with your approval document', 'Works'],
  ['Passive discovery (Shodan, Censys)', 'Declared providers and an API key', 'Works'],
  ['Web exposure scan (Nuclei)', 'A grant, and DNS proof for public addresses', 'Experimental'],
  ['Port and service scanning', 'A grant, and DNS proof for public addresses', 'Not enabled'],
  ['Repository secrets', 'Repository policy', 'Not enabled'],
] as const;

export const CHANGELOG_ENTRIES = [
  {
    date: '24 December 2026',
    title: 'Stricter results, tab completion and a user guide, v0.1.3',
    items: [
      'Every port open to the internet is recorded. Database ports such as 6379, 9200 and 27017 passed before.',
      'Data that was not read is no longer reported as a pass, and a changed report is refused.',
      'After upgrading, collect snapshots again and add the new AWS and Kubernetes read permissions.',
      'Tab completion for bash, zsh and fish, and a task-by-task user guide.',
    ],
  },
  {
    date: '23 December 2026',
    title: 'Attack chains claim only what was checked, v0.1.2',
    items: [
      'The AI-port chain appears only for an open AI-port finding.',
      'Other findings that occur together are marked "Possible", with a note that InfraGuard has not checked they are connected.',
    ],
  },
  {
    date: '23 December 2026',
    title: 'Web exposure scan and per-project workspaces, v0.1.1',
    items: [
      'Experimental web check with Nuclei v3.11.1 on linux/amd64: install.sh --with-nuclei, then init --scan-domain. No independent security review yet.',
      'init now creates the workspace in the current folder, so each project has its own.',
      'infraguard uninstall and an uninstall script. Reports are kept unless you ask to delete them.',
      'A mistyped command suggests the right one, and run.sh points to the HTML report.',
    ],
  },
  {
    date: '23 December 2026',
    title: 'First pre-release, v0.1.0',
    items: [
      'Prebuilt linux/amd64 and linux/arm64 binaries on GitHub Releases, with SHA-256 checksums and an SBOM. They are not signed yet.',
      'A one-line installer that needs no Go.',
    ],
  },
  {
    date: '22 December 2026',
    title: 'Guided setup, deeper Kubernetes checks and SARIF',
    items: [
      'infraguard init creates a workspace and a run.sh that collects and audits.',
      'infraguard discover-script suggests an init command from your kubectl context, AWS identity and host names.',
      'New Kubernetes checks: Pod Security Admission, IRSA roles and external exposure.',
      'report --format sarif writes SARIF 2.1.0. It has not been uploaded to GitHub code scanning yet.',
      'Findings can be accepted for up to 90 days with a named approval. Report schema is now 1.4.',
      'Scanner runs are recorded, and doctor verifies declared scanner binaries. No scanner is enabled.',
    ],
  },
  {
    date: '20 December 2026 and earlier',
    title: 'Core assessment pipeline',
    items: [
      'DNS, email, TLS and HTTP checks through one guarded network layer.',
      'AWS, Kubernetes and host checks from read-only snapshots.',
      'Hash-chained audit log, correlate, diff, history, anchor and SBOM.',
    ],
  },
] as const;
