import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Download } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { CodeWindow, YamlCodeBlock } from '../components/ui/CodeWindow';
import { RELEASE_META } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

const DOC_SECTIONS = [
  { id: 'requirements', label: 'Installation & Requirements' },
  { id: 'cli', label: 'CLI Commands' },
  { id: 'config', label: 'YAML Configuration v1' },
  { id: 'trusted-dirs', label: 'Trusted Directories (ADR-0012)' },
  { id: 'grants', label: 'Authorization & Grants' },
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
    activity: baseline
    network: private
    assets: [internal.example.net]
    cidrs: [10.20.0.0/24]
    not_before: 2026-12-01T00:00:00Z
    not_after: 2026-12-31T23:59:59Z
    approved_by: "Security Owner"
    reference: "CHG-1042"
    document: ./approvals/CHG-1042.pdf
    document_sha256: "<64-hex-sha256>"
    revoked: false`;

export function DocsPage() {
  usePageMeta({
    title: 'Documentation — InfraGuard',
    description:
      'Installation requirements, implemented CLI commands (validate, plan, doctor, version), YAML v1 specification, ADR-0012 trusted directories, and authorization grants.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Documentation"
        eyebrow="CLI & Configuration Reference"
        eyebrowTone="cyan"
        title="InfraGuard Documentation"
        description="Aligned with the current M1-E-R1 CLI implementation. All commands execute offline with zero target network traffic."
        aside={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/playground"
              className="surface-card rounded-xl px-4 py-2.5 text-xs font-semibold text-primary hover:border-[#43D9B5]/45"
            >
              Try Playground
            </Link>
            <Link
              to="/downloads"
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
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
              <div className="flex items-center gap-2 px-2 pb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                <BookOpen className="h-3.5 w-3.5 text-accent-emerald" />
                <span>On This Page</span>
              </div>
              <nav aria-label="Documentation sections" className="space-y-1">
                {DOC_SECTIONS.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="block rounded-lg px-3 py-2 text-xs font-medium text-secondary transition-colors hover:bg-[var(--bg-surface-alt)] hover:text-primary"
                  >
                    {sec.label}
                  </a>
                ))}
              </nav>
              <div
                className="mt-4 border-t pt-3 text-[11px] text-secondary"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <Link
                  to="/security"
                  className="inline-flex items-center gap-1 font-mono font-semibold text-accent-cyan hover:underline"
                >
                  <span>Threat Model &amp; Limitations</span>
                  <ArrowRight className="h-3 w-3" />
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
                  • <strong className="text-primary">Go Toolchain:</strong> Pinned to Go{' '}
                  <code>{RELEASE_META.goVersion}</code> in <code>go.mod</code> for source builds.
                </li>
                <li>
                  • <strong className="text-primary">Operating System:</strong> Linux with kernel{' '}
                  <code>5.6+</code> (<code>openat2</code> and <code>renameat2</code>). macOS and
                  Windows are compile-only for <code>version</code> and <code>help</code> (Exit 6
                  otherwise).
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
                <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-xs text-[#43D9B5]">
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
                Implemented CLI Commands
              </h2>
              <p className="mt-2 text-sm text-secondary">
                CLI usage synopsis:{' '}
                <code className="text-accent-emerald">
                  infraguard version | validate --config FILE | plan --config FILE | doctor | help
                </code>
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  {
                    cmd: 'infraguard doctor',
                    desc: 'Probes kernel openat2, renameat2, ownership/mode semantics, and hostile env vars inside a temp dir.',
                  },
                  {
                    cmd: 'infraguard validate --config FILE',
                    desc: 'Walks config via openat2, validates strict YAML v1, IDNA hostnames, CIDRs, IMDS denylist, and baseline authz.',
                  },
                  {
                    cmd: 'infraguard plan --config FILE',
                    desc: 'Dry-run planner (M1-B): prints resolved domains, CIDRs, checks, exclusions, rate limits, and blockers with zero traffic.',
                  },
                  {
                    cmd: 'infraguard version | help',
                    desc: 'Prints VCS revision, Go toolchain version, and platform/arch (portable across OSes).',
                  },
                ].map((c) => (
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
                showTrafficLights
                title="configs/example.yaml"
                copyText={EXAMPLE_YAML}
              >
                <YamlCodeBlock yaml={EXAMPLE_YAML} keyPrefix="docs-example" />
              </CodeWindow>
            </section>

            <section
              id="trusted-dirs"
              className="scroll-mt-24 border-t pt-12"
              style={{ borderColor: 'var(--border-subtle)' }}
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
                copyText={`install -D -m 600 configs/example.yaml "$HOME/infraguard-config/example.yaml"\n./bin/infraguard validate --config "$HOME/infraguard-config/example.yaml"\n./bin/infraguard plan --config "$HOME/infraguard-config/example.yaml"`}
              >
                <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#E5EDF8]">
                  <code>{`install -D -m 600 configs/example.yaml "$HOME/infraguard-config/example.yaml"\n./bin/infraguard validate --config "$HOME/infraguard-config/example.yaml"\n./bin/infraguard plan --config "$HOME/infraguard-config/example.yaml"`}</code>
                </pre>
              </CodeWindow>
            </section>

            <section
              id="grants"
              className="scroll-mt-24 border-t pt-12"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <h2 className="font-display text-2xl font-bold text-primary">
                Authorization Grants (Private Baseline)
              </h2>
              <p className="mt-2 text-sm text-secondary">
                Private-network baseline configurations require <code>authorization.grants_file</code>{' '}
                (inside the configuration directory) and <code>authorization.grant_id</code>. Grants
                are never merged; run assets and CIDRs must be subsets of the selected grant.
              </p>
              <CodeWindow
                className="mt-5"
                showTrafficLights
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
