import { motion } from 'framer-motion';
import { AlertTriangle, Terminal, ExternalLink } from 'lucide-react';
import { RELEASE_META } from '../data/infraguard';
import { BrandLogo } from '../components/BrandLogo';
import { BinaryDownloadsPanel } from '../components/setup/BinaryDownloadsPanel';
import { ConfigBuilderPanel } from '../components/setup/ConfigBuilderPanel';
import { ExitCodeMatrix } from '../components/setup/ExitCodeMatrix';
import { CodeWindow } from '../components/ui/CodeWindow';
import { PageHeader } from '../components/ui/PageHeader';
import { usePageMeta } from '../hooks/usePageMeta';

const SETUP_STEPS = [
  { num: '01', title: 'Download & Verify', href: '#downloads', desc: 'SHA-256 + binary' },
  { num: '02', title: 'Qualify Host', href: '#host-setup', desc: 'doctor + 0700 dir' },
  { num: '03', title: 'Build Config', href: '#config-builder', desc: 'Strict YAML v1' },
  { num: '04', title: 'Exit Precedence', href: '#exit-matrix', desc: 'Build & codes' },
];

export function SetupDownloadsPage() {
  usePageMeta({
    title: 'Setup & Downloads — InfraGuard',
    description:
      'Download the compiled InfraGuard M1-A Linux binary, verify SHA-256 digests, configure an ADR-0012 trusted directory, and build a validated YAML configuration.',
  });

  const doctorCmd = 'env -u SSL_CERT_FILE -u SSL_CERT_DIR -u GODEBUG infraguard doctor';

  const trustedDirCmd = `install -d -m 700 "$HOME/infraguard-config"
install -m 600 example.yaml "$HOME/infraguard-config/example.yaml"
env -u SSL_CERT_FILE -u SSL_CERT_DIR -u GODEBUG infraguard validate --config "$HOME/infraguard-config/example.yaml"`;

  const buildFromSourceCmd = `git clone ${RELEASE_META.repoUrl}.git
cd infraguard
go mod verify
make build
make verify`;

  return (
    <div className="pb-24">
      <PageHeader
        breadcrumb="Setup & Downloads"
        eyebrow={`Setup & Binary Artifacts · ${RELEASE_META.milestone}`}
        eyebrowTone="amber"
        title="Download & Qualify InfraGuard"
        description={
          <>
            Download the compiled <code className="text-accent-amber">linux/amd64</code> binary,
            verify its SHA-256 digest, establish an ADR-0012 trusted directory, and build a
            strict-validated YAML configuration.
          </>
        }
        aside={
          <div className="code-surface flex items-center gap-4 rounded-2xl p-4">
            <BrandLogo className="h-16 w-16 shrink-0 drop-shadow-[0_0_16px_rgba(245,158,11,0.22)]" />
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                Brand Kit
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px]">
                <a
                  href="/brand/infraguard-mark.svg"
                  download
                  className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-zinc-300 transition-colors hover:border-amber-500/50 hover:text-amber-300"
                >
                  mark.svg
                </a>
                <a
                  href="/brand/infraguard-lockup.svg"
                  download
                  className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-zinc-300 transition-colors hover:border-amber-500/50 hover:text-amber-300"
                >
                  lockup.svg
                </a>
                <a
                  href="/brand/infraguard-logo.png"
                  download
                  className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-zinc-300 transition-colors hover:border-amber-500/50 hover:text-amber-300"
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
          className="space-y-6"
        >
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-accent-amber">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>Pre-Release Scope:</strong> M1-A validates config &amp; probes host kernel
              features (<code>version</code>, <code>validate</code>, <code>doctor</code>). Network
              assessment arrives in M1-C / M2.
            </span>
          </div>

          <div
            className="hairline-grid grid gap-px overflow-hidden rounded-2xl border sm:grid-cols-2 lg:grid-cols-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {SETUP_STEPS.map((step) => (
              <a
                key={step.num}
                href={step.href}
                className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--bg-surface-alt)]"
                style={{ backgroundColor: 'var(--bg-surface)' }}
              >
                <span className="tabular-nums flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/12 font-mono text-xs font-bold text-accent-amber">
                  {step.num}
                </span>
                <div>
                  <div className="text-xs font-semibold text-primary">{step.title}</div>
                  <div className="font-mono text-[11px] text-secondary">{step.desc}</div>
                </div>
              </a>
            ))}
          </div>
        </motion.div>

        <BinaryDownloadsPanel />

        <section id="host-setup" className="mt-14 scroll-mt-20">
          <h2 className="font-display text-2xl font-bold text-primary">
            2. Guided Host &amp; Directory Setup (ADR-0012)
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-secondary">
            InfraGuard refuses tampered environments or configs inside group/world-writable
            directories (including standard <code className="text-primary">0775</code> git
            checkouts or <code className="text-primary">/tmp</code>).
          </p>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="surface-card flex flex-col justify-between rounded-2xl p-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="tabular-nums flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 font-mono text-xs font-bold text-accent-amber">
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
                  <code className="text-accent-amber">GODEBUG</code> are set. Use{' '}
                  <code className="text-primary">env -u</code> if your shell or CI injects them.
                </p>
              </div>

              <CodeWindow className="mt-4" title="Host probe" copyText={doctorCmd}>
                <pre className="overflow-x-auto p-4 font-mono text-xs text-emerald-300">
                  <code>{doctorCmd}</code>
                </pre>
              </CodeWindow>
            </div>

            <div className="surface-card flex flex-col justify-between rounded-2xl p-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="tabular-nums flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/15 font-mono text-xs font-bold text-accent-cyan">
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
                <pre className="overflow-x-auto p-4 font-mono text-xs text-amber-200">
                  <code>{trustedDirCmd}</code>
                </pre>
              </CodeWindow>
            </div>
          </div>
        </section>

        <ConfigBuilderPanel />

        <section id="exit-matrix" className="mt-14 grid scroll-mt-20 gap-6 lg:grid-cols-12">
          <div className="surface-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-accent-amber" />
                <h2 className="font-display text-xl font-bold text-primary">Build from Source</h2>
              </div>
              <p className="mt-2 text-xs text-secondary">
                Requires Go <code className="text-primary">{RELEASE_META.goVersion}</code>.
                Verifies module checksums, builds <code className="text-primary">bin/infraguard</code>
                , and runs race-checked tests &amp; <code className="text-primary">go vet</code>.
              </p>

              <CodeWindow className="mt-4" title="Source build" copyText={buildFromSourceCmd}>
                <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-200">
                  <code>{buildFromSourceCmd}</code>
                </pre>
              </CodeWindow>
            </div>

            <a
              href={RELEASE_META.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-amber hover:underline"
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
