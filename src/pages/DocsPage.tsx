import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Download } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { CodeWindow, YamlCodeBlock } from '../components/ui/CodeWindow';
import { RELEASE_META } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

const DOC_SECTIONS = [
  { id: 'requirements', label: 'Installation & Requirements' },
  { id: 'cli', label: 'CLI Commands (12)' },
  { id: 'config', label: 'YAML Configuration v1' },
  { id: 'trusted-dirs', label: 'Trusted Directories (ADR-0012)' },
  { id: 'grants', label: 'Authorization & Snapshots' },
] as const;

const CLI_REFERENCE = [
  { cmd: 'infraguard audit --config FILE', desc: 'Execute authorized checks or snapshot audits, sealing audit.jsonl and report.json.' },
  { cmd: 'infraguard validate --config FILE', desc: 'Verify strict YAML v1 syntax, target scope, grants, and approval SHA-256 digests offline.' },
  { cmd: 'infraguard plan --config FILE', desc: 'Print effective targets, checks, rate ceilings, and blockers with zero network traffic.' },
  { cmd: 'infraguard correlate --reports FILE[,FILE...]', desc: 'Rank multi-layer attack chains and single chokepoint fixes while flagging prompt injections.' },
  { cmd: 'infraguard report --input FILE --format html', desc: 'Render context-escaped HTML remediation playbooks ordered by dependency sequence.' },
  { cmd: 'infraguard diff --previous A --current B', desc: 'Compare two verified reports conservatively without clearing findings after incomplete runs.' },
  { cmd: 'infraguard history --dir DIR', desc: 'Inspect run directories chronologically after verifying immutable ledger integrity.' },
  { cmd: 'infraguard anchor --dir DIR --run ID [--verify FILE]', desc: 'Export or verify off-host ig-anchor-1 ledger proofs.' },
  { cmd: 'infraguard sbom', desc: 'Emit CycloneDX 1.5 JSON software bill of materials and enforce OSI license policy offline.' },
  { cmd: 'infraguard doctor', desc: 'Probe openat2, renameat2, user namespaces, and manifest binary digests safely.' },
  { cmd: 'infraguard version | help [COMMAND]', desc: 'Print revision, Go version, schema version, and single-source flag reference.' },
] as const;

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

const GRANT_EXAMPLE_YAML = `version: 1
grants:
  - id: GR-2026-001
    activity: cloud
    network: provider
    assets: [aws-prod-account]
    not_before: 2026-12-01T00:00:00Z
    not_after: 2026-12-31T23:59:59Z
    approved_by: "Security Owner"
    reference: "CHG-1042"
    document: ./approvals/CHG-1042.pdf
    document_sha256: "<64-hex-sha256>"
    revoked: false`;

export function DocsPage() {
  usePageMeta({
    title: 'Documentation: InfraGuard',
    description:
      'Complete CLI reference (validate, plan, audit, report, correlate, diff, history, sbom, anchor, doctor, version, help), YAML v1 config, ADR-0012 trusted dirs, and grants.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Documentation"
        eyebrow="CLI & Configuration Reference"
        eyebrowTone="cyan"
        title="InfraGuard Documentation"
        description="Complete 12-command CLI reference aligned with the current Go codebase on main."
        aside={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/playground"
              className="surface-card rounded-xl px-4 py-2.5 text-xs font-semibold text-primary hover:border-accent/45 active:scale-[0.97]"
            >
              Try Playground
            </Link>
            <Link
              to="/downloads"
              className="keycap-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold active:scale-[0.97]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Downloads</span>
            </Link>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Sticky Sidebar */}
          <aside className="min-w-0 lg:col-span-3">
            <div className="surface-card sticky top-24 rounded-2xl p-4">
              <div className="flex items-center gap-2 px-2 pb-2 text-xs font-semibold text-muted">
                <BookOpen className="h-3.5 w-3.5 text-accent-emerald" aria-hidden="true" />
                <span>On This Page</span>
              </div>
              <nav aria-label="Documentation sections" className="space-y-1">
                {DOC_SECTIONS.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="block rounded-lg px-3 py-2 text-xs font-medium text-secondary transition-colors hover:bg-paper-3 hover:text-primary"
                  >
                    {sec.label}
                  </a>
                ))}
              </nav>
              <div className="mt-4 border-t border-rule pt-3 text-xs text-secondary">
                <Link
                  to="/security"
                  className="inline-flex items-center gap-1 font-semibold text-accent-cyan hover:underline"
                >
                  <span>Threat Model &amp; Limitations</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>

          {/* Documentation Content */}
          <div className="min-w-0 space-y-14 lg:col-span-9">
            <section id="requirements" className="scroll-mt-24">
              <h2 className="font-display text-2xl font-bold text-primary">
                Installation &amp; Host Requirements
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-secondary">
                <li>
                  • <strong className="text-primary">Go Toolchain:</strong> Build from source with Go{' '}
                  <code>{RELEASE_META.goVersion}</code> across <code>linux/amd64</code> and{' '}
                  <code>linux/arm64</code>.
                </li>
                <li>
                  • <strong className="text-primary">Operating System:</strong> Full <code>audit</code>{' '}
                  storage requires Linux <code>5.6+</code> (<code>openat2</code>,{' '}
                  <code>renameat2</code>) on <code>ext2</code>/<code>ext3</code>/<code>ext4</code>.
                  macOS and Windows run offline commands (<code>version</code>, <code>sbom</code>,{' '}
                  <code>help</code>) and exit 6 for Linux host probes.
                </li>
                <li>
                  • <strong className="text-primary">Environment Gate (B7):</strong> Refuses startup
                  with Exit 6 if <code>GODEBUG</code>, <code>SSL_CERT_FILE</code>, or{' '}
                  <code>SSL_CERT_DIR</code> are set.
                </li>
              </ul>

              <CodeWindow
                className="mt-5"
                title="Build & qualify host"
                copyText={`make build\n./bin/infraguard doctor`}
              >
                <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-xs text-terminal-accent">
                  <code>{`make build\n./bin/infraguard doctor`}</code>
                </pre>
              </CodeWindow>
            </section>

            <section
              id="cli"
              className="scroll-mt-24 border-t pt-12"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <h2 className="font-display text-2xl font-bold text-primary">
                CLI Commands (12 Implemented Subcommands)
              </h2>
              <p className="mt-2 text-sm text-secondary">
                Generated from the single-source command registry in{' '}
                <code className="text-accent-emerald">internal/cli/docs.go</code>.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {CLI_REFERENCE.map((c) => (
                  <div key={c.cmd} className="surface-card rounded-xl p-4">
                    <code className="font-mono text-xs font-semibold text-accent-emerald">
                      {c.cmd}
                    </code>
                    <p className="mt-2 text-xs leading-relaxed text-secondary">{c.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section
              id="config"
              className="scroll-mt-24 border-t pt-12"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <h2 className="font-display text-2xl font-bold text-primary">
                Strict YAML v1 Configuration
              </h2>
              <p className="mt-2 text-sm text-secondary">
                Single-document YAML bounded to 256 KiB, depth 10, 10,000 nodes, and 4 KiB scalars.
                Unknown keys, anchors, aliases, tags, nulls, and implicit type coercion fail closed
                with Exit 2.
              </p>

              <CodeWindow
                className="mt-5"
                title="docs/examples/public-baseline.yaml"
                copyText={EXAMPLE_YAML}
              >
                <YamlCodeBlock yaml={EXAMPLE_YAML} keyPrefix="docs-example" />
              </CodeWindow>
            </section>

            <section
              id="trusted-dirs"
              className="scroll-mt-24 border-t border-rule pt-12"
            >
              <h2 className="font-display text-2xl font-bold text-primary">
                Trusted Input Directories (ADR-0012)
              </h2>
              <p className="mt-2 text-sm text-secondary">
                Configs must be regular files (<code>Nlink == 1</code>) owned by you or{' '}
                <code>root</code>, non-writable by group/others, with no symlinks or{' '}
                <code>..</code> components anywhere in the path. Standard <code>0775</code> git
                checkouts are refused.
              </p>

              <CodeWindow
                className="mt-5"
                title="Install config into a trusted 0700 directory"
                copyText={`install -D -m 600 docs/examples/public-baseline.yaml "$HOME/infraguard-config/example.yaml"\n./bin/infraguard validate --config "$HOME/infraguard-config/example.yaml"\n./bin/infraguard audit --config "$HOME/infraguard-config/example.yaml"`}
              >
                <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-terminal-ink">
                  <code>{`install -D -m 600 docs/examples/public-baseline.yaml "$HOME/infraguard-config/example.yaml"\n./bin/infraguard validate --config "$HOME/infraguard-config/example.yaml"\n./bin/infraguard audit --config "$HOME/infraguard-config/example.yaml"`}</code>
                </pre>
              </CodeWindow>
            </section>

            <section
              id="grants"
              className="scroll-mt-24 border-t border-rule pt-12"
            >
              <h2 className="font-display text-2xl font-bold text-primary">
                Authorization Grants &amp; Offline Snapshots
              </h2>
              <p className="mt-2 text-sm text-secondary">
                Private-network, active, cloud, Kubernetes, and repository configurations require{' '}
                <code>authorization.grants_file</code> and <code>authorization.grant_id</code>.
                Cloud/K8s/host checks also configure <code>infra.snapshot_file</code> and optional{' '}
                <code>infra.max_snapshot_age</code>.
              </p>
              <CodeWindow
                className="mt-5"
                title="grants.yaml (example structure)"
                copyText={GRANT_EXAMPLE_YAML}
              >
                <YamlCodeBlock yaml={GRANT_EXAMPLE_YAML} keyPrefix="docs-grant" />
              </CodeWindow>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
