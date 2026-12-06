import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Cpu, Download, FileCode, Scale, ShieldAlert, ShieldCheck, Terminal } from 'lucide-react';
import { M10_RELEASE_ARTIFACTS, PRODUCT_STATUS, RELEASE_META } from '../../data/infraguard';
import { CopyButton } from '../ui/CopyButton';
import { CodeWindow } from '../ui/CodeWindow';
import { usePortalMode } from '../../context/usePortalMode';

type TargetPlatform = 'source-m1er1' | 'legacy-m1a' | 'compile-only' | 'm10-release';

const BASE_PLATFORM_TABS: { id: TargetPlatform; label: string }[] = [
  { id: 'source-m1er1', label: `Source Build (${PRODUCT_STATUS.currentMilestone})` },
  { id: 'legacy-m1a', label: 'M1-A Snapshot (linux/amd64)' },
  { id: 'compile-only', label: 'macOS / Windows' },
];

const M10_PLATFORM_TABS: { id: TargetPlatform; label: string }[] = [
  { id: 'm10-release', label: 'M10 Signed Release + SBOM (Preview)' },
  ...BASE_PLATFORM_TABS,
];

export function BinaryDownloadsPanel() {
  const { isM10Preview } = usePortalMode();
  const [selectedPlatform, setSelectedPlatform] = useState<TargetPlatform>('source-m1er1');
  const tabs = isM10Preview ? M10_PLATFORM_TABS : BASE_PLATFORM_TABS;
  const platform: TargetPlatform =
    !isM10Preview && selectedPlatform === 'm10-release' ? 'source-m1er1' : selectedPlatform;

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
          1. Source Qualification &amp; Pre-Release Artifacts
        </h2>

        <div
          role="tablist"
          aria-label="Artifact and platform selection"
          className="surface-card flex flex-wrap gap-1.5 rounded-xl p-1"
        >
          {tabs.map((tab) => {
            const active = platform === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedPlatform(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-all ${
                  active
                    ? 'bg-[#43D9B5] font-semibold text-[#06131C] shadow-sm'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {isM10Preview && platform === 'm10-release' && (
        <motion.div
          role="tabpanel"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 grid gap-6 lg:grid-cols-12"
        >
          <div className="surface-card min-w-0 rounded-2xl border-[#79B8FF]/40 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-primary">
                  Signed M10 Release Matrix ({M10_RELEASE_ARTIFACTS.version})
                </h3>
                <p className="text-xs text-secondary">
                  Simulated target-state artifact provenance showing Cosign OIDC attestation &amp; SPDX 2.3 SBOM.
                </p>
              </div>
              <span className="rounded-full border border-[#43D9B5]/40 bg-[#43D9B5]/12 px-3 py-1 font-mono text-xs font-semibold text-accent-emerald">
                COSIGN + SBOM (PREVIEW)
              </span>
            </div>

            <div className="surface-alt mt-5 overflow-hidden rounded-xl">
              <table className="w-full text-left text-xs">
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  <tr>
                    <th className="px-3.5 py-2 font-mono font-medium text-muted">linux/amd64</th>
                    <td className="px-3.5 py-2 font-mono text-primary break-all">
                      sha256:{M10_RELEASE_ARTIFACTS.linuxAmd64Sha256}
                    </td>
                  </tr>
                  <tr>
                    <th className="px-3.5 py-2 font-mono font-medium text-muted">linux/arm64</th>
                    <td className="px-3.5 py-2 font-mono text-primary break-all">
                      sha256:{M10_RELEASE_ARTIFACTS.linuxArm64Sha256}
                    </td>
                  </tr>
                  <tr>
                    <th className="px-3.5 py-2 font-mono font-medium text-muted">SBOM</th>
                    <td className="px-3.5 py-2 font-mono text-secondary break-all">
                      {M10_RELEASE_ARTIFACTS.sbomFormat}
                    </td>
                  </tr>
                  <tr>
                    <th className="px-3.5 py-2 font-mono font-medium text-muted">Cosign Identity</th>
                    <td className="px-3.5 py-2 font-mono text-secondary break-all">
                      {M10_RELEASE_ARTIFACTS.cosignIdentity}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <CodeWindow
            className="lg:col-span-5"
            title="Verify Cosign Signature + SBOM (M10 Preview)"
            copyText={`cosign verify-blob --certificate-identity "${M10_RELEASE_ARTIFACTS.cosignIdentity}" --signature infraguard.sig infraguard-linux-amd64\n./infraguard verify --sbom infraguard.spdx.json`}
          >
            <pre tabIndex={0} className="overflow-x-auto p-5 font-mono text-[11px] leading-relaxed text-[#E5EDF8]">
              <code>{`cosign verify-blob \\\n  --certificate-identity "${M10_RELEASE_ARTIFACTS.cosignIdentity}" \\\n  --signature infraguard.sig \\\n  infraguard-linux-amd64\n\n./infraguard verify --sbom infraguard.spdx.json`}</code>
            </pre>
          </CodeWindow>
        </motion.div>
      )}

      {platform === 'source-m1er1' && (
        <motion.div
          role="tabpanel"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 grid gap-6 lg:grid-cols-12"
        >
          <div className="surface-card min-w-0 rounded-2xl border-[#43D9B5]/30 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#43D9B5]/35 bg-[#43D9B5]/12">
                  <Terminal className="h-5 w-5 text-accent-emerald" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-primary">
                    Build {PRODUCT_STATUS.currentMilestone} from Source (Recommended)
                  </h3>
                  <p className="text-xs text-secondary">
                    Go {RELEASE_META.goVersion} · {RELEASE_META.kernelMin} ·{' '}
                    {PRODUCT_STATUS.productionReady ? 'Production' : 'Not production-ready'}
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#60A5FA]/40 bg-[#60A5FA]/10 px-3 py-1 font-mono text-xs font-semibold text-accent-cyan">
                CURRENT REPO ({PRODUCT_STATUS.currentMilestone})
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-secondary">
              The core repository is at <strong className="text-primary">{PRODUCT_STATUS.currentMilestone}</strong>{' '}
              (including <code className="text-accent-emerald">plan</code> from accepted M1-B and
              storage/audit libraries). Pre-built signed release binaries are deferred until M10.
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
              <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-xs text-[#79B8FF]">
                <code>{arm64BuildCmd}</code>
              </pre>
            </CodeWindow>
          </div>

          <CodeWindow
            className="lg:col-span-5"
            title="Clone + Verify + Build"
            copyText={sourceBuildCmd}
            footer={
              <p className="text-xs text-[#9FB0C7]">
                Includes <code className="text-[#E5EDF8]">validate</code>,{' '}
                <code className="text-[#E5EDF8]">plan</code>,{' '}
                <code className="text-[#E5EDF8]">doctor</code>, and{' '}
                <code className="text-[#E5EDF8]">version</code>.
              </p>
            }
          >
            <pre tabIndex={0} className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-[#E5EDF8]">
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
          <div className="surface-card min-w-0 rounded-2xl border-amber-400/35 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-400/10">
                  <Cpu className="h-5 w-5 text-accent-amber" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-primary">
                    {RELEASE_META.snapshotMilestone} (<code className="text-accent-emerald">linux/amd64</code>)
                  </h3>
                  <p className="text-xs text-secondary">
                    Older M1-A artifact (`version`, `validate`, `doctor`, `help` only)
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 font-mono text-xs font-semibold text-accent-amber">
                UNSIGNED · BEHIND M1-E-R1
              </span>
            </div>

            {/* Required Provenance Table */}
            <div className="surface-alt mt-5 overflow-hidden rounded-xl">
              <table className="w-full text-left text-xs">
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {[
                    ['Milestone', 'M1-A (Accepted snapshot; behind M1-E-R1 source)'],
                    ['Source commit', `${RELEASE_META.commit} (${RELEASE_META.revisionFull})`],
                    ['Architecture', 'linux/amd64 (Linux 5.6+)'],
                    ['Signature', 'Explicitly unsigned (signing arrives at M10)'],
                    ['Qualification', 'M1-A unit/fuzz/import checks passed; M1-E-R1 qualification pending'],
                    ['Production readiness', 'Not production-ready'],
                  ].map(([k, v]) => (
                    <tr key={k}>
                      <th className="px-3.5 py-2 font-mono font-medium text-muted">{k}</th>
                      <td className="px-3.5 py-2 font-mono text-primary break-all">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-2.5 text-xs text-accent-amber">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                A checksum hosted alongside a binary detects transport corruption only—it does not
                establish independent publisher authenticity without signatures.
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={`/downloads/${RELEASE_META.binaryFilename}`}
                download={RELEASE_META.binaryFilename}
                className="surface-card inline-flex items-center gap-2 rounded-xl border-amber-400/40 px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:border-[#43D9B5]/60"
              >
                <Download className="h-4 w-4 text-accent-amber" />
                <span>Download M1-A Snapshot ({RELEASE_META.binarySize})</span>
              </a>

              <a
                href="/downloads/example.yaml"
                download="example.yaml"
                className="surface-alt inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-primary hover:border-[#60A5FA]/50"
              >
                <FileCode className="h-4 w-4 text-accent-cyan" />
                <span>example.yaml</span>
              </a>

              <a
                href="/downloads/SHA256SUMS.txt"
                download="SHA256SUMS.txt"
                className="surface-alt inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-primary hover:border-[#43D9B5]/50"
              >
                <ShieldCheck className="h-4 w-4 text-accent-emerald" />
                <span>SHA256SUMS.txt</span>
              </a>

              <a
                href="/downloads/LICENSE"
                download="LICENSE"
                className="surface-alt inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium text-primary hover:border-[#60A5FA]/50"
              >
                <Scale className="h-4 w-4 text-secondary" />
                <span>LICENSE</span>
              </a>
            </div>

            <div className="code-surface mt-5 rounded-xl p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#9FB0C7]">
                  Verified Binary SHA-256 Digest
                </span>
                <CopyButton text={RELEASE_META.binarySha256} label="Copy SHA-256" />
              </div>
              <div className="mt-2 break-all font-mono text-xs text-[#43D9B5]">
                {RELEASE_META.binarySha256}
              </div>
            </div>
          </div>

          <CodeWindow
            className="lg:col-span-5"
            title="Download + SHA-256 Check"
            copyText={snapshotVerifyCmd}
            footer={
              <p className="text-xs text-[#9FB0C7]">
                Verifies integrity against <code className="text-[#E5EDF8]">SHA256SUMS.txt</code>{' '}
                for the M1-A snapshot only.
              </p>
            }
          >
            <pre tabIndex={0} className="overflow-x-auto p-5 font-mono text-[11px] leading-relaxed text-[#E5EDF8]">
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
          className="surface-card mt-6 rounded-2xl border-rose-500/35 p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-bold text-primary">
                macOS (<code className="text-accent-rose">darwin/arm64</code>) &amp; Windows (
                <code className="text-accent-rose">windows/amd64</code>)
              </h3>
              <p className="mt-1 text-sm text-secondary">
                Per <strong>ADR-0009</strong>, macOS and Windows are{' '}
                <strong>compile-only</strong>. Only <code>version</code> and <code>help</code>{' '}
                execute; <code>validate</code>, <code>plan</code>, and <code>doctor</code> fail
                closed with <strong>Exit 6</strong> because <code>openat2</code> and{' '}
                <code>RENAME_NOREPLACE</code> are unavailable.
              </p>
            </div>
            <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-3 py-1 font-mono text-xs font-semibold text-accent-rose">
              EXIT 6 REFUSAL
            </span>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-xs text-accent-amber">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Run InfraGuard inside a Linux 5.6+ VM or container on macOS/Windows hosts for{' '}
              <code>validate</code>, <code>plan</code>, and <code>doctor</code>.
            </span>
          </div>
        </motion.div>
      )}
    </section>
  );
}
