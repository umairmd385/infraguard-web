import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Cpu, Download, FileCode, Scale, ShieldAlert, ShieldCheck, Terminal } from 'lucide-react';
import { M10_RELEASE_ARTIFACTS, PRODUCT_STATUS, RELEASE_META } from '../../data/infraguard';
import { CopyButton } from '../ui/CopyButton';
import { CodeWindow } from '../ui/CodeWindow';

type TargetPlatform = 'source-main' | 'supply-chain' | 'legacy-m1a' | 'compile-only';

const PLATFORM_TABS: { id: TargetPlatform; label: string }[] = [
  { id: 'source-main', label: `Source Build (${PRODUCT_STATUS.currentMilestone})` },
  { id: 'supply-chain', label: 'SBOM & Anchor Proof' },
  { id: 'legacy-m1a', label: 'M1-A Legacy Snapshot' },
  { id: 'compile-only', label: 'macOS / Windows' },
];

export function BinaryDownloadsPanel() {
  const [platform, setPlatform] = useState<TargetPlatform>('source-main');

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const snapshotVerifyCmd = `curl -fsSLO "${origin}/downloads/${RELEASE_META.binaryFilename}"
curl -fsSLO "${origin}/downloads/SHA256SUMS.txt"
sha256sum -c SHA256SUMS.txt --ignore-missing
chmod +x ${RELEASE_META.binaryFilename}`;

  const sourceBuildCmd = `git clone ${RELEASE_META.repoUrl}.git
cd infraguard
go mod verify
make build
./bin/infraguard doctor`;

  const arm64BuildCmd = `GOOS=linux GOARCH=arm64 go build -o infraguard-linux-arm64 ./cmd/infraguard
./infraguard-linux-arm64 doctor`;

  return (
    <section id="downloads" className="mt-12 scroll-mt-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-bold text-primary">
          1. Source Build, SBOM &amp; Artifact Reference
        </h2>

        <div
          role="tablist"
          aria-label="Artifact and platform selection"
          className="surface-card flex flex-wrap gap-1.5 rounded-xl p-1"
        >
          {PLATFORM_TABS.map((tab) => {
            const active = platform === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPlatform(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors active:scale-[0.97] ${
                  active
                    ? 'bg-accent font-semibold text-accent-ink shadow-sm'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {platform === 'supply-chain' && (
        <motion.div
          role="tabpanel"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 grid gap-6 lg:grid-cols-12"
        >
          <div className="surface-card min-w-0 rounded-2xl border-accent/35 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-primary">
                  Offline Supply Chain &amp; Anchoring ({M10_RELEASE_ARTIFACTS.version})
                </h3>
                <p className="text-xs text-secondary">
                  CycloneDX 1.5 SBOM emission (<code>infraguard sbom</code>), OSI license allowlist
                  enforcement, and off-host <code>ig-anchor-1</code> ledger receipts.
                </p>
              </div>
              <span className="rounded-full border border-accent/40 bg-accent/12 px-3 py-1 text-xs font-semibold text-accent-emerald">
                CycloneDX 1.5 + ig-anchor-1
              </span>
            </div>

            <div className="surface-alt mt-5 overflow-hidden rounded-xl">
              <table className="w-full text-left text-xs">
                <tbody className="divide-y divide-rule">
                  <tr>
                    <th className="px-3.5 py-2 font-mono font-medium text-muted">SBOM command</th>
                    <td className="px-3.5 py-2 font-mono text-primary break-all">
                      {M10_RELEASE_ARTIFACTS.sbomFormat}
                    </td>
                  </tr>
                  <tr>
                    <th className="px-3.5 py-2 font-mono font-medium text-muted">
                      Signing &amp; Anchoring
                    </th>
                    <td className="px-3.5 py-2 font-mono text-secondary break-all">
                      {M10_RELEASE_ARTIFACTS.cosignIdentity}
                    </td>
                  </tr>
                  <tr>
                    <th className="px-3.5 py-2 font-mono font-medium text-muted">v1.0 release gate</th>
                    <td className="px-3.5 py-2 text-accent-amber">
                      Tagged binary release awaits external security review O-4
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <CodeWindow
            className="lg:col-span-5"
            title="Emit CycloneDX 1.5 SBOM & Verify Anchor"
            copyText={`./bin/infraguard sbom > infraguard.cdx.json\n./bin/infraguard anchor --dir ./reports --run <32-hex-run-id> > run-anchor.json\n./bin/infraguard anchor --dir ./reports --run <32-hex-run-id> --verify run-anchor.json`}
          >
            <pre tabIndex={0} className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-terminal-ink">
              <code>{`./bin/infraguard sbom > infraguard.cdx.json\n\n./bin/infraguard anchor --dir ./reports --run <run_id> > run-anchor.json\n./bin/infraguard anchor --dir ./reports --run <run_id> --verify run-anchor.json`}</code>
            </pre>
          </CodeWindow>
        </motion.div>
      )}

      {platform === 'source-main' && (
        <motion.div
          role="tabpanel"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 grid gap-6 lg:grid-cols-12"
        >
          <div className="surface-card min-w-0 rounded-2xl border-accent/30 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/35 bg-accent/12">
                  <Terminal className="h-5 w-5 text-accent-emerald" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-primary">
                    Build {PRODUCT_STATUS.currentMilestone} from source (recommended)
                  </h3>
                  <p className="text-xs text-secondary">
                    Go {RELEASE_META.goVersion}, {RELEASE_META.kernelMin}, 12 commands complete
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-accent/40 bg-accent/12 px-3 py-1 font-mono text-xs font-semibold text-accent-emerald">
                Repo: main
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-secondary">
              Building from <strong className="text-primary">main</strong> includes all 12 CLI
              commands (<code className="text-accent-emerald">audit</code>,{' '}
              <code className="text-accent-emerald">report</code>,{' '}
              <code className="text-accent-emerald">correlate</code>,{' '}
              <code className="text-accent-emerald">diff</code>,{' '}
              <code className="text-accent-emerald">anchor</code>,{' '}
              <code className="text-accent-emerald">sbom</code>). External human security review O-4
              remains open before tagging formal v1.0 downloads.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="surface-alt rounded-xl p-3.5 text-xs">
                <div className="font-mono font-semibold text-primary">Linux x86_64 (amd64)</div>
                <div className="mt-1 text-secondary">{PRODUCT_STATUS.supportedPlatforms.linuxAmd64}</div>
              </div>
              <div className="surface-alt rounded-xl p-3.5 text-xs">
                <div className="font-mono font-semibold text-primary">Linux ARM64 (arm64)</div>
                <div className="mt-1 text-secondary">{PRODUCT_STATUS.supportedPlatforms.linuxArm64}</div>
              </div>
            </div>

            <CodeWindow className="mt-5" title="Cross-compile for ARM64 Linux" copyText={arm64BuildCmd}>
              <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-xs text-terminal-cloud">
                <code>{arm64BuildCmd}</code>
              </pre>
            </CodeWindow>
          </div>

          <CodeWindow
            className="lg:col-span-5"
            title="Clone, Verify, and Build"
            copyText={sourceBuildCmd}
            footer={
              <p className="text-xs text-terminal-muted">
                Builds all 12 CLI commands (<code className="text-terminal-ink">validate</code>{' '}
                through <code className="text-terminal-ink">anchor</code>).
              </p>
            }
          >
            <pre tabIndex={0} className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-terminal-ink">
              <code>{sourceBuildCmd}</code>
            </pre>
          </CodeWindow>
        </motion.div>
      )}

      {platform === 'legacy-m1a' && (
        <motion.div
          role="tabpanel"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 grid gap-6 lg:grid-cols-12"
        >
          <div className="surface-card min-w-0 rounded-2xl border-warn/35 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-warn/35 bg-warn/10">
                  <Cpu className="h-5 w-5 text-accent-amber" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-primary">
                    {RELEASE_META.snapshotMilestone} (<code className="text-accent-emerald">linux/amd64</code>)
                  </h3>
                  <p className="text-xs text-secondary">
                    Archived M1-A binary (<code>version</code>, <code>validate</code>, <code>doctor</code>, <code>help</code> only)
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-warn/40 bg-warn/10 px-3 py-1 text-xs font-semibold text-accent-amber">
                Archived M1-A snapshot
              </span>
            </div>

            <div className="surface-alt mt-5 overflow-hidden rounded-xl">
              <table className="w-full text-left text-xs">
                <tbody className="divide-y divide-rule">
                  {[
                    ['Milestone', 'M1-A (Historical snapshot; behind current main CLI)'],
                    ['Source commit', `${RELEASE_META.commit} (${RELEASE_META.revisionFull})`],
                    ['Architecture', 'linux/amd64 (Linux 5.6+)'],
                    ['Signature', 'Explicitly unsigned archive snapshot'],
                    ['Qualification', 'M1-A unit/fuzz/import checks passed; build main for full CLI'],
                    ['Production readiness', 'Historical reference only'],
                  ].map(([k, v]) => (
                    <tr key={k}>
                      <th className="px-3.5 py-2 font-medium text-muted">{k}</th>
                      <td className="px-3.5 py-2 font-mono text-primary break-all">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-warn/30 bg-warn/10 px-3.5 py-2.5 text-xs text-accent-amber">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                A checksum hosted alongside a binary detects transport corruption only: it does not
                establish independent publisher authenticity without signatures.
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={`/downloads/${RELEASE_META.binaryFilename}`}
                download={RELEASE_META.binaryFilename}
                className="surface-alt inline-flex items-center gap-2 rounded-xl border-warn/40 px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:border-accent/60"
              >
                <Download className="h-4 w-4 text-accent-amber" aria-hidden="true" />
                <span>Download M1-A Snapshot ({RELEASE_META.binarySize})</span>
              </a>

              <a
                href="/downloads/example.yaml"
                download="example.yaml"
                className="surface-alt inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-primary hover:border-cloud/50"
              >
                <FileCode className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
                <span>example.yaml</span>
              </a>

              <a
                href="/downloads/SHA256SUMS.txt"
                download="SHA256SUMS.txt"
                className="surface-alt inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-primary hover:border-accent/50"
              >
                <ShieldCheck className="h-4 w-4 text-accent-emerald" aria-hidden="true" />
                <span>SHA256SUMS.txt</span>
              </a>

              <a
                href="/downloads/LICENSE"
                download="LICENSE"
                className="surface-alt inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-primary hover:border-cloud/50"
              >
                <Scale className="h-4 w-4 text-secondary" aria-hidden="true" />
                <span>LICENSE</span>
              </a>
            </div>

            <div className="code-surface mt-5 rounded-xl p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-terminal-muted">
                  Verified binary SHA-256 digest
                </span>
                <CopyButton text={RELEASE_META.binarySha256} label="Copy SHA-256" />
              </div>
              <div className="mt-2 break-all font-mono text-xs text-terminal-accent">
                {RELEASE_META.binarySha256}
              </div>
            </div>
          </div>

          <CodeWindow
            className="lg:col-span-5"
            title="Download and SHA-256 Check"
            copyText={snapshotVerifyCmd}
            footer={
              <p className="text-xs text-terminal-muted">
                Verifies integrity against <code className="text-terminal-ink">SHA256SUMS.txt</code>{' '}
                for the M1-A snapshot only.
              </p>
            }
          >
            <pre tabIndex={0} className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-terminal-ink">
              <code>{snapshotVerifyCmd}</code>
            </pre>
          </CodeWindow>
        </motion.div>
      )}

      {platform === 'compile-only' && (
        <motion.div
          role="tabpanel"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface-card mt-6 rounded-2xl border-danger/35 p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-bold text-primary">
                macOS (<code className="text-accent-rose">darwin/arm64</code>) &amp; Windows (
                <code className="text-accent-rose">windows/amd64</code>)
              </h3>
              <p className="mt-1 text-sm text-secondary">
                Per <strong>ADR-0009</strong>, macOS and Windows run offline commands (<code>version</code>,{' '}
                <code>sbom</code>, <code>help</code>), while <code>audit</code>,{' '}
                <code>validate</code>, <code>plan</code>, and <code>doctor</code> fail closed with{' '}
                <strong>Exit 6</strong> where Linux <code>openat2</code> / <code>RENAME_NOREPLACE</code>{' '}
                are absent.
              </p>
            </div>
            <span className="rounded-full border border-danger/40 bg-danger/15 px-3 py-1 font-mono text-xs font-semibold text-accent-rose">
              Exit 6 for Linux probes
            </span>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-warn/25 bg-warn/10 px-4 py-3 text-xs text-accent-amber">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Run InfraGuard inside a Linux 5.6+ VM or container on macOS/Windows hosts for full{' '}
              <code>audit</code> and <code>ext4</code> ledger storage.
            </span>
          </div>
        </motion.div>
      )}
    </section>
  );
}
