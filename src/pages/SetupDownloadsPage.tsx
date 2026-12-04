import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  Copy,
  Check,
  Terminal,
  ShieldCheck,
  AlertTriangle,
  Cpu,
  FileCode,
  FolderLock,
  CheckCircle2,
  XCircle,
  ExternalLink,
} from 'lucide-react';
import { BLOCKED_CLOUD_ENDPOINTS, EXIT_CODES, RELEASE_META } from '../data/infraguard';

type TargetPlatform = 'linux-amd64' | 'linux-arm64' | 'compile-only';

function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts; ignore silently.
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-300 transition-colors hover:border-emerald-500/50 hover:text-emerald-300"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-400" />
          <span className="text-emerald-300">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

const ALL_MODULES = ['dns', 'email', 'tls', 'http'] as const;

export function SetupDownloadsPage() {
  const [platform, setPlatform] = useState<TargetPlatform>('linux-amd64');

  const [projectName, setProjectName] = useState('example-audit');
  const [environment, setEnvironment] = useState('production');
  const [domainsInput, setDomainsInput] = useState('example.com');
  const [cidrsInput, setCidrsInput] = useState('');
  const [network, setNetwork] = useState<'public' | 'private'>('public');
  const [modules, setModules] = useState<string[]>(['dns', 'email', 'tls', 'http']);
  const [resolver, setResolver] = useState('');
  const [failOn, setFailOn] = useState('high');
  const [outputDir, setOutputDir] = useState('./reports');

  const toggleModule = (mod: string) => {
    setModules((prev) =>
      prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]
    );
  };

  const domains = useMemo(
    () =>
      domainsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [domainsInput]
  );

  const cidrs = useMemo(
    () =>
      cidrsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [cidrsInput]
  );

  const validationErrors = useMemo(() => {
    const errs: { field: string; message: string; exitCode: number }[] = [];

    if (!/^[a-z0-9-]{1,64}$/.test(projectName)) {
      errs.push({
        field: 'project.name',
        message: 'must match [a-z0-9-]{1,64}',
        exitCode: 2,
      });
    }
    if (!environment.trim() || environment.length > 64) {
      errs.push({
        field: 'project.environment',
        message: 'must be 1 to 64 characters',
        exitCode: 2,
      });
    }
    if (modules.length === 0) {
      errs.push({
        field: 'assessment.modules',
        message: 'must list at least one module (empty list means none)',
        exitCode: 2,
      });
    }
    if (domains.length + cidrs.length === 0) {
      errs.push({
        field: 'scope',
        message: 'needs at least one domain or CIDR',
        exitCode: 2,
      });
    }
    for (const d of domains) {
      if (/[ %@:/\\[\]*_?#]/.test(d) || /^\d+$/.test(d)) {
        errs.push({
          field: 'scope.domains',
          message: `invalid hostname form (${d})`,
          exitCode: 2,
        });
      }
    }
    if (resolver.trim() !== '') {
      const hostOnly = resolver.trim().replace(/^\[|\]$/g, '').split(':')[0];
      if (BLOCKED_CLOUD_ENDPOINTS.includes(hostOnly)) {
        errs.push({
          field: 'dns.resolver',
          message: 'address is a blocked cloud endpoint',
          exitCode: 2,
        });
      }
      if (resolver.trim().endsWith(':853')) {
        errs.push({
          field: 'dns.resolver',
          message: 'port must be 1-65535 and not 853',
          exitCode: 2,
        });
      }
      if (/[a-zA-Z]/.test(hostOnly) && !hostOnly.includes(':')) {
        errs.push({
          field: 'dns.resolver',
          message: 'must be a literal IP address, optionally with a port',
          exitCode: 2,
        });
      }
    }
    if (outputDir.split('/').includes('..')) {
      errs.push({
        field: 'reporting.output_directory',
        message: 'path must not contain ".." (ADR-0012)',
        exitCode: 2,
      });
    }
    if (network === 'private') {
      errs.push({
        field: 'authorization',
        message: 'private network requires a grant (verified from M1-B; exits 3 in M1-A)',
        exitCode: 3,
      });
    }
    return errs;
  }, [projectName, environment, modules, domains, cidrs, resolver, outputDir, network]);

  const generatedYaml = useMemo(() => {
    const lines = [
      'version: 1',
      'project:',
      `  name: ${projectName || 'example-audit'}`,
      `  environment: ${environment || 'production'}`,
      'scope:',
    ];
    if (domains.length > 0) {
      lines.push('  domains:');
      domains.forEach((d) => lines.push(`    - ${d}`));
    }
    if (cidrs.length > 0) {
      lines.push('  cidrs:');
      cidrs.forEach((c) => lines.push(`    - ${c}`));
    }
    lines.push('assessment:');
    lines.push('  activity: baseline');
    lines.push(`  network: ${network}`);
    lines.push(`  modules: [${modules.join(', ')}]`);
    if (resolver.trim()) {
      lines.push('dns:');
      lines.push(`  resolver: "${resolver.trim()}"`);
    }
    if (failOn !== 'high') {
      lines.push('policy:');
      lines.push(`  fail_on: ${failOn}`);
    }
    if (outputDir.trim() && outputDir.trim() !== './reports') {
      lines.push('reporting:');
      lines.push(`  output_directory: ${outputDir.trim()}`);
    }
    return lines.join('\n') + '\n';
  }, [projectName, environment, domains, cidrs, network, modules, resolver, failOn, outputDir]);

  const downloadGeneratedYaml = () => {
    const blob = new Blob([generatedYaml], { type: 'text/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName || 'infraguard'}.yaml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const quickInstallCmd = `curl -fsSLO "${window.location.origin}/downloads/${RELEASE_META.binaryFilename}"
curl -fsSLO "${window.location.origin}/downloads/SHA256SUMS.txt"
sha256sum -c SHA256SUMS.txt --ignore-missing
chmod +x ${RELEASE_META.binaryFilename}
sudo install -m 0755 ${RELEASE_META.binaryFilename} /usr/local/bin/infraguard`;

  const doctorCmd = `env -u SSL_CERT_FILE -u SSL_CERT_DIR -u GODEBUG infraguard doctor`;

  const trustedDirCmd = `install -d -m 700 "$HOME/infraguard-config"
install -m 600 example.yaml "$HOME/infraguard-config/example.yaml"
env -u SSL_CERT_FILE -u SSL_CERT_DIR -u GODEBUG infraguard validate --config "$HOME/infraguard-config/example.yaml"`;

  const buildFromSourceCmd = `git clone ${RELEASE_META.repoUrl}.git
cd infraguard
go mod verify
make build
make verify`;

  const inputClass =
    'mt-1.5 w-full rounded-xl px-3 py-2 font-mono text-xs surface-alt text-primary focus:border-emerald-500 focus:outline-none';

  return (
    <div className="bg-security-grid min-h-screen pb-24 pt-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Release Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface-card rounded-3xl p-6 sm:p-8 lg:p-10"
        >
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-500">
                <Download className="h-3.5 w-3.5" />
                <span>SETUP &amp; BINARY ARTIFACTS · {RELEASE_META.milestone}</span>
              </div>
              <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-primary sm:text-5xl">
                Download &amp; Qualify InfraGuard
              </h1>
              <p className="mt-3 max-w-2xl text-base text-secondary">
                Download the compiled <code className="text-emerald-500">linux/amd64</code> binary,
                verify its SHA-256 digest, establish an ADR-0012 trusted directory, and build a
                strict-validated YAML configuration.
              </p>

              <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-500 max-w-2xl">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Pre-Release Scope:</strong> M1-A validates config &amp; probes host
                  kernel features (<code>version</code>, <code>validate</code>, <code>doctor</code>
                  ). Network assessment arrives in M1-C / M2.
                </span>
              </div>
            </div>

            {/* Brand Emblem Showcase */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#05080F] p-5 lg:col-span-4">
              <img
                src="/brand/infraguard-logo.png"
                alt="InfraGuard Fail-Closed Shield Emblem"
                className="h-36 w-36 rounded-2xl object-contain"
              />
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono">
                <a
                  href="/brand/infraguard-mark.svg"
                  download
                  className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300"
                >
                  mark.svg
                </a>
                <a
                  href="/brand/infraguard-lockup.svg"
                  download
                  className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300"
                >
                  lockup.svg
                </a>
                <a
                  href="/brand/infraguard-logo.png"
                  download
                  className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300"
                >
                  emblem.png
                </a>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Section 1: Platform Selector & Binary Downloads */}
        <section className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-primary">
              1. Binary Downloads &amp; Platform Matrix
            </h2>
            <div className="flex flex-wrap gap-1.5 rounded-xl p-1 surface-card">
              {[
                { id: 'linux-amd64' as const, label: 'Linux x86_64 (Primary)' },
                { id: 'linux-arm64' as const, label: 'Linux ARM64 (Preview)' },
                { id: 'compile-only' as const, label: 'macOS / Windows' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPlatform(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-all ${
                    platform === tab.id
                      ? 'bg-emerald-500 text-slate-950 font-semibold shadow-sm'
                      : 'text-secondary hover:text-primary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {platform === 'linux-amd64' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 grid gap-6 lg:grid-cols-12"
            >
              <div className="surface-card rounded-2xl p-6 lg:col-span-7 border-emerald-500/30">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15">
                      <Cpu className="h-5 w-5 text-emerald-500" />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-primary">
                        Linux x86_64 (<code className="text-emerald-500">linux/amd64</code>)
                      </h3>
                      <p className="text-xs text-secondary">
                        Built with Go {RELEASE_META.goVersion} · Kernel 5.6+ required
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 font-mono text-xs font-semibold text-emerald-500">
                    PRIMARY · VERIFIED
                  </span>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={`/downloads/${RELEASE_META.binaryFilename}`}
                    download={RELEASE_META.binaryFilename}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_8px_24px_rgba(16,185,129,0.3)] transition-all hover:bg-emerald-400"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download Binary ({RELEASE_META.binarySize})</span>
                  </a>

                  <a
                    href="/downloads/example.yaml"
                    download="example.yaml"
                    className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-colors surface-alt text-primary hover:border-emerald-500/40"
                  >
                    <FileCode className="h-4 w-4 text-cyan-500" />
                    <span>example.yaml</span>
                  </a>

                  <a
                    href="/downloads/SHA256SUMS.txt"
                    download="SHA256SUMS.txt"
                    className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-colors surface-alt text-primary hover:border-emerald-500/40"
                  >
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    <span>SHA256SUMS.txt</span>
                  </a>
                </div>

                <div className="mt-6 rounded-xl border border-slate-800 bg-[#060A13] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      Binary SHA-256 Digest
                    </span>
                    <CopyButton text={RELEASE_META.binarySha256} label="Copy SHA-256" />
                  </div>
                  <div className="mt-2 break-all font-mono text-xs text-emerald-300">
                    {RELEASE_META.binarySha256}
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#060A13] p-6 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-200">
                      Curl + Verify + Install
                    </span>
                    <CopyButton text={quickInstallCmd} />
                  </div>
                  <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-[#04070D] p-4 font-mono text-[11px] leading-relaxed text-slate-300">
                    <code>{quickInstallCmd}</code>
                  </pre>
                </div>
                <p className="mt-4 text-xs text-slate-400">
                  Verifies checksum against <code className="text-slate-300">SHA256SUMS.txt</code>{' '}
                  before placing the binary in <code className="text-slate-300">/usr/local/bin</code>.
                </p>
              </div>
            </motion.div>
          )}

          {platform === 'linux-arm64' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 surface-card rounded-2xl p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-primary">
                    Linux ARM64 (<code className="text-cyan-500">linux/arm64</code>)
                  </h3>
                  <p className="mt-1 text-sm text-secondary">
                    Enabled in <code className="text-primary">platform.Supported()</code> and{' '}
                    <code className="text-primary">go vet</code> verified, but{' '}
                    <strong className="text-amber-500">not yet runtime-qualified</strong> in CI.
                  </p>
                </div>
                <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 font-mono text-xs font-semibold text-amber-500">
                  NOT RUNTIME-QUALIFIED
                </span>
              </div>

              <div className="mt-5 rounded-xl border border-slate-800 bg-[#060A13] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-slate-400">
                    Build &amp; qualify locally on ARM64 Linux (Go 1.27.4)
                  </span>
                  <CopyButton
                    text={`GOOS=linux GOARCH=arm64 go build -o infraguard-linux-arm64 ./cmd/infraguard\n./infraguard-linux-arm64 doctor`}
                  />
                </div>
                <pre className="mt-3 overflow-x-auto font-mono text-xs text-cyan-200">
                  <code>{`GOOS=linux GOARCH=arm64 go build -o infraguard-linux-arm64 ./cmd/infraguard\n./infraguard-linux-arm64 doctor`}</code>
                </pre>
              </div>
            </motion.div>
          )}

          {platform === 'compile-only' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 surface-card rounded-2xl p-6 border-rose-500/35"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-primary">
                    macOS (<code className="text-rose-500">darwin/arm64</code>) &amp; Windows (
                    <code className="text-rose-500">windows/amd64</code>)
                  </h3>
                  <p className="mt-1 text-sm text-secondary">
                    Per <strong>ADR-0009</strong>, macOS and Windows are{' '}
                    <strong>compile-only</strong>. Only <code>version</code> and <code>help</code>{' '}
                    execute; <code className="text-rose-500">validate</code> and{' '}
                    <code className="text-rose-500">doctor</code> fail closed with{' '}
                    <strong>Exit 6</strong> because <code>openat2</code> and{' '}
                    <code>RENAME_NOREPLACE</code> are unavailable.
                  </p>
                </div>
                <span className="rounded-full border border-rose-500/40 bg-rose-500/15 px-3 py-1 font-mono text-xs font-semibold text-rose-500">
                  EXIT 6 REFUSAL
                </span>
              </div>
            </motion.div>
          )}
        </section>

        {/* Section 2: Guided Setup */}
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-primary">
            2. Guided Host &amp; Directory Setup (ADR-0012)
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-secondary">
            InfraGuard refuses tampered environments or configs inside group/world-writable
            directories (including standard <code className="text-primary">0775</code> git
            checkouts or <code className="text-primary">/tmp</code>).
          </p>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="surface-card rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 font-mono text-xs font-bold text-emerald-500">
                    01
                  </span>
                  <h3 className="font-display text-lg font-semibold text-primary">
                    Qualify Kernel &amp; Environment
                  </h3>
                </div>
                <CopyButton text={doctorCmd} />
              </div>

              <p className="mt-3 text-xs leading-relaxed text-secondary">
                Boundary <strong>B7</strong> refuses startup (Exit 6) if{' '}
                <code className="text-amber-500">SSL_CERT_FILE</code>,{' '}
                <code className="text-amber-500">SSL_CERT_DIR</code>, or{' '}
                <code className="text-amber-500">GODEBUG</code> are set. Use{' '}
                <code className="text-primary">env -u</code> if your shell or CI injects them.
              </p>

              <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-[#060A13] p-4 font-mono text-xs text-emerald-300">
                <code>{doctorCmd}</code>
              </pre>
            </div>

            <div className="surface-card rounded-2xl p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/15 font-mono text-xs font-bold text-cyan-500">
                    02
                  </span>
                  <h3 className="font-display text-lg font-semibold text-primary">
                    Create Private Config Directory
                  </h3>
                </div>
                <CopyButton text={trustedDirCmd} />
              </div>

              <p className="mt-3 text-xs leading-relaxed text-secondary">
                Every directory from <code className="text-primary">/</code> down to your config
                file must be owned by you or <code className="text-primary">root</code> and not
                group/world writable (<code className="text-primary">go-w</code>).
              </p>

              <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-[#060A13] p-4 font-mono text-xs text-cyan-300">
                <code>{trustedDirCmd}</code>
              </pre>
            </div>
          </div>
        </section>

        {/* Section 3: Interactive YAML Config Builder */}
        <section className="mt-14">
          <div>
            <h2 className="font-display text-2xl font-bold text-primary">
              3. Interactive Config Builder &amp; Validator
            </h2>
            <p className="mt-1 text-sm text-secondary">
              Generate a compliant <code className="text-emerald-500">version: 1</code> YAML config
              with live rules matching <code className="text-primary">internal/config</code> and{' '}
              <code className="text-primary">internal/netaddr</code>.
            </p>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Builder Form */}
            <div className="surface-card space-y-5 rounded-2xl p-6 lg:col-span-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-xs text-secondary">project.name</label>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="example-audit"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs text-secondary">
                    project.environment
                  </label>
                  <input
                    type="text"
                    value={environment}
                    onChange={(e) => setEnvironment(e.target.value)}
                    placeholder="production"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs text-secondary">
                  scope.domains (comma-separated canonical hostnames)
                </label>
                <input
                  type="text"
                  value={domainsInput}
                  onChange={(e) => setDomainsInput(e.target.value)}
                  placeholder="example.com, api.example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block font-mono text-xs text-secondary">
                  scope.cidrs (optional, comma-separated)
                </label>
                <input
                  type="text"
                  value={cidrsInput}
                  onChange={(e) => setCidrsInput(e.target.value)}
                  placeholder="e.g. 192.0.2.0/24"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-xs text-secondary">
                    assessment.network
                  </label>
                  <select
                    value={network}
                    onChange={(e) => setNetwork(e.target.value as 'public' | 'private')}
                    className={inputClass}
                  >
                    <option value="public">public (no grant needed)</option>
                    <option value="private">private (requires M1-B grant)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs text-secondary">policy.fail_on</label>
                  <select
                    value={failOn}
                    onChange={(e) => setFailOn(e.target.value)}
                    className={inputClass}
                  >
                    {['info', 'low', 'medium', 'high', 'critical', 'never'].map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs text-secondary">
                  assessment.modules
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ALL_MODULES.map((mod) => {
                    const active = modules.includes(mod);
                    return (
                      <button
                        key={mod}
                        type="button"
                        onClick={() => toggleModule(mod)}
                        className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-all ${
                          active
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-500 font-semibold'
                            : 'surface-alt text-secondary hover:text-primary'
                        }`}
                      >
                        {mod}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-xs text-secondary">
                    dns.resolver (optional IP[:port])
                  </label>
                  <input
                    type="text"
                    value={resolver}
                    onChange={(e) => setResolver(e.target.value)}
                    placeholder="e.g. 127.0.0.1:5353"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs text-secondary">
                    reporting.output_directory
                  </label>
                  <input
                    type="text"
                    value={outputDir}
                    onChange={(e) => setOutputDir(e.target.value)}
                    placeholder="./reports"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Live YAML + Validation Output */}
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-[#060A13] shadow-xl lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0B111F] px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <FolderLock className="h-4 w-4 text-emerald-400" />
                    <span className="font-mono text-xs text-slate-200">
                      {projectName || 'infraguard'}.yaml
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CopyButton text={generatedYaml} label="Copy YAML" />
                    <button
                      type="button"
                      onClick={downloadGeneratedYaml}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 font-mono text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download YAML</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto p-5 font-mono text-xs leading-6">
                  {generatedYaml.trimEnd().split('\n').map((line, i) => {
                    const colonIdx = line.indexOf(':');
                    return (
                      <div key={i} className="flex gap-4">
                        <span className="w-5 shrink-0 select-none text-right text-[11px] text-slate-600">
                          {i + 1}
                        </span>
                        <span className="whitespace-pre">
                          {colonIdx > 0 && !line.trimStart().startsWith('-') ? (
                            <>
                              <span className="text-cyan-300">{line.slice(0, colonIdx)}</span>
                              <span className="text-slate-500">:</span>
                              <span className="text-emerald-300">{line.slice(colonIdx + 1)}</span>
                            </>
                          ) : (
                            <span className="text-emerald-300">{line}</span>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-800 bg-[#0A101E] p-5">
                {validationErrors.length === 0 ? (
                  <div className="flex items-start gap-2.5 text-xs text-emerald-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <div>
                      <div className="font-semibold">Passes M1-A Schema Pre-Check (Exit 0)</div>
                      <div className="mt-0.5 text-slate-400">
                        Save with <code className="text-slate-300">chmod 600</code> inside a{' '}
                        <code className="text-slate-300">0700</code> directory, then run{' '}
                        <code className="text-emerald-300">infraguard validate</code>.
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {validationErrors.map((err) => (
                      <div
                        key={`${err.field}-${err.message}`}
                        className="flex items-start gap-2 text-xs text-rose-300"
                      >
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                        <span>
                          <code className="font-semibold text-rose-200">{err.field}</code>:{' '}
                          {err.message} <span className="font-mono">(Exit {err.exitCode})</span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Build From Source & Exit Code Reference */}
        <section className="mt-14 grid gap-6 lg:grid-cols-12">
          <div className="surface-card rounded-2xl p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-cyan-500" />
                <h2 className="font-display text-xl font-bold text-primary">Build from Source</h2>
              </div>
              <CopyButton text={buildFromSourceCmd} />
            </div>
            <p className="mt-2 text-xs text-secondary">
              Requires Go <code className="text-primary">{RELEASE_META.goVersion}</code>. Verifies
              module checksums, builds <code className="text-primary">bin/infraguard</code>, and
              runs race-checked tests &amp; <code className="text-primary">go vet</code>.
            </p>
            <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-[#060A13] p-4 font-mono text-xs leading-relaxed text-slate-200">
              <code>{buildFromSourceCmd}</code>
            </pre>
            <a
              href={RELEASE_META.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-500 hover:text-emerald-400"
            >
              <span>Browse source on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="surface-card rounded-2xl p-6 lg:col-span-7">
            <h2 className="font-display text-xl font-bold text-primary">
              Deterministic Exit Code Matrix
            </h2>
            <p className="mt-1 text-xs text-secondary">
              Precedence before execution: CLI usage (2) &rarr; startup env/platform (6) &rarr;
              config/path (2) &rarr; authz (3) &rarr; host probes (6).
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className="border-b font-mono text-muted"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <th className="py-2 pr-3">Code</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Build</th>
                    <th className="py-2">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {EXIT_CODES.map((ec) => (
                    <tr key={ec.code} className="align-top">
                      <td className="py-2.5 pr-3 font-mono font-bold text-primary">{ec.code}</td>
                      <td className="py-2.5 pr-3 font-medium text-primary">{ec.name}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                            ec.activeInM1A
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : 'surface-alt text-muted'
                          }`}
                        >
                          {ec.activeInM1A ? 'M1-A' : 'M1-D+'}
                        </span>
                      </td>
                      <td className="py-2.5 text-secondary">{ec.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
