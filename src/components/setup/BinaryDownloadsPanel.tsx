import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Cpu, Download, FileCode, Scale, ShieldCheck } from 'lucide-react';
import { RELEASE_META } from '../../data/infraguard';
import { CopyButton } from '../ui/CopyButton';
import { CodeWindow } from '../ui/CodeWindow';

type TargetPlatform = 'linux-amd64' | 'linux-arm64' | 'compile-only';

const PLATFORM_TABS: { id: TargetPlatform; label: string }[] = [
  { id: 'linux-amd64', label: 'Linux x86_64 (M1-A Snapshot)' },
  { id: 'linux-arm64', label: 'Linux ARM64 (Build from Source)' },
  { id: 'compile-only', label: 'macOS / Windows' },
];

export function BinaryDownloadsPanel() {
  const [platform, setPlatform] = useState<TargetPlatform>('linux-amd64');

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const quickInstallCmd = `curl -fsSLO "${origin}/downloads/${RELEASE_META.binaryFilename}"
curl -fsSLO "${origin}/downloads/SHA256SUMS.txt"
sha256sum -c SHA256SUMS.txt --ignore-missing
chmod +x ${RELEASE_META.binaryFilename}
sudo install -m 0755 ${RELEASE_META.binaryFilename} /usr/local/bin/infraguard`;

  const arm64Cmd = `GOOS=linux GOARCH=arm64 go build -o infraguard-linux-arm64 ./cmd/infraguard
./infraguard-linux-arm64 doctor`;

  return (
    <section id="downloads" className="mt-12 scroll-mt-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-bold text-primary">
          1. Pre-Release Snapshot Artifacts &amp; Platform Matrix
        </h2>

        <div
          role="tablist"
          aria-label="Target platform selection"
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

      {platform === 'linux-amd64' && (
        <motion.div
          role="tabpanel"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 grid gap-6 lg:grid-cols-12"
        >
          <div className="surface-card rounded-2xl border-[#43D9B5]/30 p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#43D9B5]/35 bg-[#43D9B5]/12">
                  <Cpu className="h-5 w-5 text-accent-emerald" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-primary">
                    {RELEASE_META.snapshotMilestone} (<code className="text-accent-emerald">linux/amd64</code>)
                  </h3>
                  <p className="text-xs text-secondary">
                    Go {RELEASE_META.goVersion} · Commit <code>{RELEASE_META.commit}</code> · Unsigned
                    development snapshot
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1 font-mono text-xs font-semibold text-accent-amber">
                PRE-RELEASE · UNSIGNED
              </span>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3.5 py-2.5 text-xs text-accent-amber">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                This artifact is the accepted <strong>M1-A</strong> snapshot (`version`, `validate`,
                `doctor`, `help`). Newer M1-B/M1-E-R1 changes can be built from source below; binary
                signing arrives at M10.
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={`/downloads/${RELEASE_META.binaryFilename}`}
                download={RELEASE_META.binaryFilename}
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5"
              >
                <Download className="h-4 w-4" />
                <span>Download Snapshot ({RELEASE_META.binarySize})</span>
              </a>

              <a
                href="/downloads/example.yaml"
                download="example.yaml"
                className="surface-alt inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-primary transition-colors hover:border-[#60A5FA]/50"
              >
                <FileCode className="h-4 w-4 text-accent-cyan" />
                <span>example.yaml</span>
              </a>

              <a
                href="/downloads/SHA256SUMS.txt"
                download="SHA256SUMS.txt"
                className="surface-alt inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-primary transition-colors hover:border-[#43D9B5]/50"
              >
                <ShieldCheck className="h-4 w-4 text-accent-emerald" />
                <span>SHA256SUMS.txt</span>
              </a>

              <a
                href="/downloads/LICENSE"
                download="LICENSE"
                className="surface-alt inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-primary transition-colors hover:border-[#60A5FA]/50"
              >
                <Scale className="h-4 w-4 text-secondary" />
                <span>LICENSE</span>
              </a>
            </div>

            <div className="code-surface mt-6 rounded-xl p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#9FB0C7]">
                  Binary SHA-256 Digest
                </span>
                <CopyButton text={RELEASE_META.binarySha256} label="Copy SHA-256" />
              </div>
              <div className="mt-2 break-all font-mono text-xs text-[#43D9B5]">
                {RELEASE_META.binarySha256}
              </div>
              <div className="mt-2 font-mono text-[11px] text-[#6E829D]">
                Revision: {RELEASE_META.revisionFull}
              </div>
            </div>
          </div>

          <CodeWindow
            className="lg:col-span-5"
            title="Download + SHA-256 Verify"
            copyText={quickInstallCmd}
            footer={
              <p className="text-xs text-[#9FB0C7]">
                Always verify the SHA-256 digest against{' '}
                <code className="text-[#E5EDF8]">SHA256SUMS.txt</code> before executing.
              </p>
            }
          >
            <pre className="overflow-x-auto p-5 font-mono text-[11px] leading-relaxed text-[#E5EDF8]">
              <code>{quickInstallCmd}</code>
            </pre>
          </CodeWindow>
        </motion.div>
      )}

      {platform === 'linux-arm64' && (
        <motion.div
          role="tabpanel"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface-card mt-6 rounded-2xl p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-bold text-primary">
                Linux ARM64 (<code className="text-accent-cyan">linux/arm64</code>)
              </h3>
              <p className="mt-1 text-sm text-secondary">
                CI runs build, <code className="text-primary">go vet</code>, and race tests on{' '}
                <code className="text-primary">ubuntu-24.04-arm</code>; independent qualification
                acceptance is still pending.
              </p>
            </div>
            <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 font-mono text-xs font-semibold text-accent-amber">
              BUILD FROM SOURCE
            </span>
          </div>

          <CodeWindow
            className="mt-5"
            title={`Build locally on ARM64 Linux (Go ${RELEASE_META.goVersion})`}
            copyText={arm64Cmd}
          >
            <pre className="overflow-x-auto p-4 font-mono text-xs text-[#60A5FA]">
              <code>{arm64Cmd}</code>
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
        </motion.div>
      )}
    </section>
  );
}
