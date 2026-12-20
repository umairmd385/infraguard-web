import { motion } from 'framer-motion';
import { AlertTriangle, Terminal, ExternalLink, ShieldAlert } from 'lucide-react';
import { RELEASE_META } from '../data/infraguard';
import { BrandLogo } from '../components/BrandLogo';
import { BinaryDownloadsPanel } from '../components/setup/BinaryDownloadsPanel';
import { ExitCodeMatrix } from '../components/setup/ExitCodeMatrix';
import { CodeWindow } from '../components/ui/CodeWindow';
import { PageHeader } from '../components/ui/PageHeader';
import { usePageMeta } from '../hooks/usePageMeta';

export function DownloadsPage() {
  usePageMeta({
    title: 'Downloads & Provenance: InfraGuard',
    description:
      'Build InfraGuard (Pre-v1.0 CLI) from main, verify CycloneDX 1.5 SBOMs and ig-anchor-1 receipts, configure ADR-0012 trusted directories, or inspect legacy snapshots.',
  });

  const doctorCmd = 'env -u SSL_CERT_FILE -u SSL_CERT_DIR -u GODEBUG ./bin/infraguard doctor';

  const trustedDirCmd = `install -d -m 700 "$HOME/infraguard-config"
install -m 600 docs/examples/public-baseline.yaml "$HOME/infraguard-config/example.yaml"
env -u SSL_CERT_FILE -u SSL_CERT_DIR -u GODEBUG ./bin/infraguard validate --config "$HOME/infraguard-config/example.yaml"`;

  const buildFromSourceCmd = `git clone ${RELEASE_META.repoUrl}.git
cd infraguard
go mod verify
make build
./bin/infraguard doctor`;

  return (
    <div className="pb-24">
      <PageHeader
        breadcrumb="Downloads"
        eyebrow={`Install & Provenance · Repo at ${RELEASE_META.currentMilestone}`}
        eyebrowTone="emerald"
        title="Downloads & Artifact Verification"
        description="Build the full 12-command Pre-v1.0 CLI from main, emit CycloneDX 1.5 SBOMs offline, verify ig-anchor-1 ledger proofs, or inspect the archived M1-A binary snapshot."
        aside={
          <div className="code-surface flex items-center gap-4 rounded-2xl p-4">
            <BrandLogo className="h-14 w-14 shrink-0" />
            <div>
              <div className="text-xs font-semibold text-terminal-muted">
                Brand Assets
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-xs">
                <a
                  href="/brand/infraguard-mark.svg"
                  download
                  className="rounded-md border border-rule-code bg-terminal-surface px-2 py-1 text-terminal-muted transition-colors hover:border-accent/50 hover:text-terminal-accent"
                >
                  mark.svg
                </a>
                <a
                  href="/brand/infraguard-lockup.svg"
                  download
                  className="rounded-md border border-rule-code bg-terminal-surface px-2 py-1 text-terminal-muted transition-colors hover:border-accent/50 hover:text-terminal-accent"
                >
                  lockup.svg
                </a>
                <a
                  href="/brand/infraguard-logo.png"
                  download
                  className="rounded-md border border-rule-code bg-terminal-surface px-2 py-1 text-terminal-muted transition-colors hover:border-accent/50 hover:text-terminal-accent"
                >
                  emblem.png
                </a>
              </div>
            </div>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex items-start gap-2.5 rounded-xl border border-warn/30 bg-warn/10 px-4 py-3 text-xs leading-relaxed text-accent-amber">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Pre-v1.0 Release Status:</strong> All 12 CLI commands are implemented on{' '}
              <code>main</code> (<code>audit</code>, <code>report</code>, <code>correlate</code>,{' '}
              <code>diff</code>, <code>anchor</code>, <code>sbom</code>, <code>validate</code>,{' '}
              <code>plan</code>, <code>doctor</code>). Build from source for the full binary while
              external security review (<code>O-4</code>) and power-loss crash tests complete before
              tagging <code>v1.0</code>.
            </span>
          </div>
        </motion.div>

        <BinaryDownloadsPanel />

        {/* Host & Trusted Directory Setup */}
        <section id="host-setup" className="mt-14 scroll-mt-20">
          <h2 className="font-display text-2xl font-bold text-primary">
            2. Host Qualification &amp; Trusted Directory Setup (ADR-0012)
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-secondary">
            InfraGuard refuses tampered environments or configs inside group/world-writable
            directories (including standard <code className="text-primary">0775</code> git
            checkouts or <code className="text-primary">/tmp</code>).
          </p>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="surface-card flex min-w-0 flex-col justify-between rounded-2xl p-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="tabular-nums flex h-7 w-7 items-center justify-center rounded-lg bg-accent/15 font-mono text-xs font-bold text-accent-emerald">
                    01
                  </span>
                  <h3 className="font-display text-lg font-semibold text-primary">
                    Qualify Kernel &amp; Environment
                  </h3>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-secondary">
                  Boundary <strong>B7</strong> refuses startup (Exit 6) if{' '}
                  <code className="text-accent-amber">SSL_CERT_FILE</code>,{' '}
                  <code className="text-accent-amber">SSL_CERT_DIR</code>, or{' '}
                  <code className="text-accent-amber">GODEBUG</code> are set.
                </p>
              </div>

              <CodeWindow className="mt-4" title="Host probe" copyText={doctorCmd}>
                <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-xs text-terminal-accent">
                  <code>{doctorCmd}</code>
                </pre>
              </CodeWindow>
            </div>

            <div className="surface-card flex min-w-0 flex-col justify-between rounded-2xl p-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="tabular-nums flex h-7 w-7 items-center justify-center rounded-lg bg-cloud/15 font-mono text-xs font-bold text-accent-cyan">
                    02
                  </span>
                  <h3 className="font-display text-lg font-semibold text-primary">
                    Create Private Config Directory
                  </h3>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-secondary">
                  Every directory from <code className="text-primary">/</code> down to your config
                  file must be owned by you or <code className="text-primary">root</code> and not
                  group/world writable (<code className="text-primary">go-w</code>).
                </p>
              </div>

              <CodeWindow className="mt-4" title="Trusted path setup" copyText={trustedDirCmd}>
                <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-xs text-terminal-cloud">
                  <code>{trustedDirCmd}</code>
                </pre>
              </CodeWindow>
            </div>
          </div>
        </section>

        {/* Source Build & Exit Codes */}
        <section id="exit-matrix" className="mt-14 grid scroll-mt-20 gap-6 lg:grid-cols-12">
          <div className="surface-card flex min-w-0 flex-col justify-between rounded-2xl p-6 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-primary">Build from Source</h2>
              </div>
              <p className="mt-2 text-xs text-secondary">
                Requires Go <code className="text-primary">{RELEASE_META.goVersion}</code> (exact
                pinned toolchain). Verifies module checksums and builds{' '}
                <code className="text-primary">bin/infraguard</code>.
              </p>

              <CodeWindow className="mt-4" title="Source build" copyText={buildFromSourceCmd}>
                <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-terminal-ink">
                  <code>{buildFromSourceCmd}</code>
                </pre>
              </CodeWindow>

              <div className="surface-alt mt-4 flex items-start gap-2 rounded-xl p-3 text-xs text-secondary">
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-amber" />
                <span>
                  Pre-v1.0 gates: Linux 5.6+ ext4 required for durable audit runs; O-4 external
                  human review and hardware power-loss tests remain open prior to v1.0 tag.
                </span>
              </div>
            </div>

            <a
              href={RELEASE_META.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-emerald hover:underline"
            >
              <span>Browse source on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <ExitCodeMatrix />
        </section>
      </div>
    </div>
  );
}
