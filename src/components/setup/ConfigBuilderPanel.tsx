import { useId, useMemo, useState } from 'react';
import { CheckCircle2, Download, FolderLock, RotateCcw, ShieldAlert, XCircle } from 'lucide-react';
import { BLOCKED_CLOUD_ENDPOINTS } from '../../data/infraguard';
import { CodeWindow, YamlCodeBlock } from '../ui/CodeWindow';

const ALL_MODULES = ['dns', 'email', 'tls', 'http'] as const;

interface ValidationError {
  field: string;
  message: string;
  exitCode: number;
}

function isValidCidr(cidr: string): boolean {
  const parts = cidr.split('/');
  if (parts.length !== 2) return false;
  const [ip, prefixStr] = parts;
  if (!/^\d+$/.test(prefixStr)) return false;
  const prefix = Number(prefixStr);

  const v4Octets = ip.split('.');
  if (v4Octets.length === 4) {
    const validOctets = v4Octets.every(
      (o) => /^\d{1,3}$/.test(o) && Number(o) >= 0 && Number(o) <= 255
    );
    return validOctets && prefix >= 0 && prefix <= 32;
  }

  if (ip.includes(':') && /^[0-9a-fA-F:]+$/.test(ip)) {
    return prefix >= 0 && prefix <= 128;
  }

  return false;
}

type PresetId = 'baseline' | 'resolver' | 'imds' | 'dot853' | 'private';

export function ConfigBuilderPanel() {
  const baseId = useId();
  const [projectName, setProjectName] = useState('example-audit');
  const [environment, setEnvironment] = useState('production');
  const [domainsInput, setDomainsInput] = useState('example.com');
  const [cidrsInput, setCidrsInput] = useState('');
  const [network, setNetwork] = useState<'public' | 'private'>('public');
  const [modules, setModules] = useState<string[]>(['dns', 'email', 'tls', 'http']);
  const [resolver, setResolver] = useState('');
  const [failOn, setFailOn] = useState('high');

  const applyPreset = (preset: PresetId) => {
    if (preset === 'baseline') {
      setProjectName('example-audit');
      setEnvironment('production');
      setDomainsInput('example.com');
      setCidrsInput('');
      setNetwork('public');
      setModules(['dns', 'email', 'tls', 'http']);
      setResolver('');
      setFailOn('high');
    } else if (preset === 'resolver') {
      setProjectName('edge-dns-audit');
      setEnvironment('production');
      setDomainsInput('example.com, api.example.com');
      setCidrsInput('');
      setNetwork('public');
      setModules(['dns', 'tls']);
      setResolver('127.0.0.1:5353');
      setFailOn('medium');
    } else if (preset === 'imds') {
      setProjectName('ssrf-probe-test');
      setEnvironment('production');
      setDomainsInput('example.com');
      setCidrsInput('');
      setNetwork('public');
      setModules(['dns']);
      setResolver('169.254.169.254');
      setFailOn('high');
    } else if (preset === 'dot853') {
      setProjectName('dot-port-test');
      setEnvironment('production');
      setDomainsInput('example.com');
      setCidrsInput('');
      setNetwork('public');
      setModules(['dns']);
      setResolver('1.1.1.1:853');
      setFailOn('high');
    } else {
      setProjectName('corp-internal');
      setEnvironment('staging');
      setDomainsInput('');
      setCidrsInput('10.20.0.0/24');
      setNetwork('private');
      setModules(['dns', 'tls']);
      setResolver('');
      setFailOn('high');
    }
  };

  const toggleModule = (mod: string) => {
    setModules((prev) => (prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]));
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

  const validationErrors = useMemo<ValidationError[]>(() => {
    const errs: ValidationError[] = [];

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
    for (const c of cidrs) {
      if (!isValidCidr(c)) {
        errs.push({
          field: 'scope.cidrs',
          message: `invalid CIDR notation (${c})`,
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
    if (network === 'private') {
      errs.push({
        field: 'authorization',
        message: 'private network requires a grant (verified from M1-B; exits 3 in M1-A)',
        exitCode: 3,
      });
    }
    return errs;
  }, [projectName, environment, modules, domains, cidrs, resolver, network]);

  const errorFor = (field: string) => validationErrors.find((e) => e.field === field);

  const policyChecks = [
    {
      label: 'Schema & Project',
      ok: !errorFor('project.name') && !errorFor('project.environment'),
    },
    {
      label: 'Modules Selected',
      ok: !errorFor('assessment.modules'),
    },
    {
      label: 'IDNA & CIDR Scope',
      ok: !errorFor('scope') && !errorFor('scope.domains') && !errorFor('scope.cidrs'),
    },
    {
      label: 'IMDS & Port 853',
      ok: !errorFor('dns.resolver'),
    },
    {
      label: 'Authz Boundary',
      ok: !errorFor('authorization'),
    },
  ];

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
    return lines.join('\n') + '\n';
  }, [projectName, environment, domains, cidrs, network, modules, resolver, failOn]);

  const downloadGeneratedYaml = () => {
    const blob = new Blob([generatedYaml], { type: 'text/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName || 'infraguard'}.yaml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getInputClass = (hasError: boolean) =>
    `mt-1.5 w-full rounded-xl px-3 py-2 font-mono text-xs surface-alt text-primary focus:outline-none ${
      hasError
        ? 'border-rose-500/70 focus:border-rose-500'
        : 'focus:border-amber-500'
    }`;

  return (
    <section id="config-builder" className="mt-14 scroll-mt-20">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold text-primary">
            3. Interactive Config Builder &amp; Adversarial Pre-Check
          </h2>
          <p className="mt-1 text-sm text-secondary">
            Build a compliant <code className="text-accent-amber">version: 1</code> YAML config or
            trigger negative security presets matching <code className="text-primary">internal/config</code>{' '}
            and <code className="text-primary">internal/netaddr</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => applyPreset('baseline')}
            className="surface-card inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs text-secondary transition-colors hover:border-emerald-500/45 hover:text-primary"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Public Baseline</span>
          </button>
          <button
            type="button"
            onClick={() => applyPreset('resolver')}
            className="surface-card rounded-lg px-3 py-1.5 font-mono text-xs text-secondary transition-colors hover:border-amber-500/45 hover:text-primary"
          >
            Local Resolver
          </button>
          <button
            type="button"
            onClick={() => applyPreset('imds')}
            className="surface-card inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-mono text-xs text-accent-rose transition-colors hover:border-rose-500/50"
          >
            <ShieldAlert className="h-3 w-3" />
            <span>Test: IMDS SSRF</span>
          </button>
          <button
            type="button"
            onClick={() => applyPreset('dot853')}
            className="surface-card inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-mono text-xs text-accent-rose transition-colors hover:border-rose-500/50"
          >
            <ShieldAlert className="h-3 w-3" />
            <span>Test: Port 853 (DoT)</span>
          </button>
          <button
            type="button"
            onClick={() => applyPreset('private')}
            className="surface-card rounded-lg px-3 py-1.5 font-mono text-xs text-accent-amber transition-colors hover:border-amber-500/50"
          >
            Private (Exit 3)
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Builder Form */}
        <div className="surface-card space-y-5 rounded-2xl p-6 lg:col-span-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`${baseId}-project-name`}
                className="block font-mono text-xs text-secondary"
              >
                project.name
              </label>
              <input
                id={`${baseId}-project-name`}
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="example-audit"
                className={getInputClass(Boolean(errorFor('project.name')))}
              />
              {errorFor('project.name') && (
                <p className="mt-1 font-mono text-[11px] text-accent-rose">
                  {errorFor('project.name')?.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={`${baseId}-project-env`}
                className="block font-mono text-xs text-secondary"
              >
                project.environment
              </label>
              <input
                id={`${baseId}-project-env`}
                type="text"
                value={environment}
                onChange={(e) => setEnvironment(e.target.value)}
                placeholder="production"
                className={getInputClass(Boolean(errorFor('project.environment')))}
              />
              {errorFor('project.environment') && (
                <p className="mt-1 font-mono text-[11px] text-accent-rose">
                  {errorFor('project.environment')?.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor={`${baseId}-scope-domains`}
              className="block font-mono text-xs text-secondary"
            >
              scope.domains (comma-separated canonical hostnames)
            </label>
            <input
              id={`${baseId}-scope-domains`}
              type="text"
              value={domainsInput}
              onChange={(e) => setDomainsInput(e.target.value)}
              placeholder="example.com, api.example.com"
              className={getInputClass(Boolean(errorFor('scope.domains') || errorFor('scope')))}
            />
            {errorFor('scope.domains') && (
              <p className="mt-1 font-mono text-[11px] text-accent-rose">
                {errorFor('scope.domains')?.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`${baseId}-scope-cidrs`}
              className="block font-mono text-xs text-secondary"
            >
              scope.cidrs (optional, comma-separated)
            </label>
            <input
              id={`${baseId}-scope-cidrs`}
              type="text"
              value={cidrsInput}
              onChange={(e) => setCidrsInput(e.target.value)}
              placeholder="e.g. 192.0.2.0/24"
              className={getInputClass(Boolean(errorFor('scope.cidrs') || errorFor('scope')))}
            />
            {errorFor('scope.cidrs') && (
              <p className="mt-1 font-mono text-[11px] text-accent-rose">
                {errorFor('scope.cidrs')?.message}
              </p>
            )}
            {errorFor('scope') && (
              <p className="mt-1 font-mono text-[11px] text-accent-rose">
                {errorFor('scope')?.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`${baseId}-network`}
                className="block font-mono text-xs text-secondary"
              >
                assessment.network
              </label>
              <select
                id={`${baseId}-network`}
                value={network}
                onChange={(e) => setNetwork(e.target.value as 'public' | 'private')}
                className={getInputClass(Boolean(errorFor('authorization')))}
              >
                <option value="public">public (no grant needed)</option>
                <option value="private">private (requires M1-B grant)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor={`${baseId}-fail-on`}
                className="block font-mono text-xs text-secondary"
              >
                policy.fail_on
              </label>
              <select
                id={`${baseId}-fail-on`}
                value={failOn}
                onChange={(e) => setFailOn(e.target.value)}
                className={getInputClass(false)}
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
            <span className="block font-mono text-xs text-secondary">assessment.modules</span>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Assessment modules">
              {ALL_MODULES.map((mod) => {
                const active = modules.includes(mod);
                return (
                  <button
                    key={mod}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleModule(mod)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-all ${
                      active
                        ? 'border-amber-500 bg-amber-500/15 font-semibold text-accent-amber'
                        : 'surface-alt text-secondary hover:text-primary'
                    }`}
                  >
                    {mod}
                  </button>
                );
              })}
            </div>
            {errorFor('assessment.modules') && (
              <p className="mt-1.5 font-mono text-[11px] text-accent-rose">
                {errorFor('assessment.modules')?.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`${baseId}-resolver`}
              className="block font-mono text-xs text-secondary"
            >
              dns.resolver (optional literal IP[:port], port 853 disallowed)
            </label>
            <input
              id={`${baseId}-resolver`}
              type="text"
              value={resolver}
              onChange={(e) => setResolver(e.target.value)}
              placeholder="e.g. 127.0.0.1:5353"
              className={getInputClass(Boolean(errorFor('dns.resolver')))}
            />
            {errorFor('dns.resolver') && (
              <p className="mt-1 font-mono text-[11px] text-accent-rose">
                {errorFor('dns.resolver')?.message}
              </p>
            )}
          </div>
        </div>

        {/* Live YAML + Pre-Flight Rule Audit */}
        <CodeWindow
          className="lg:col-span-6"
          title={
            <span className="inline-flex items-center gap-2">
              <FolderLock className="h-4 w-4 text-amber-400" />
              <span>{projectName || 'infraguard'}.yaml</span>
            </span>
          }
          copyText={generatedYaml}
          copyLabel="Copy YAML"
          headerRight={
            <button
              type="button"
              onClick={downloadGeneratedYaml}
              className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] font-semibold transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download YAML</span>
            </button>
          }
          footer={
            <div className="space-y-3">
              {/* 5-Gate Security Rule Matrix */}
              <div className="flex flex-wrap gap-1.5">
                {policyChecks.map((chk) => (
                  <span
                    key={chk.label}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] ${
                      chk.ok
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                    }`}
                  >
                    {chk.ok ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <XCircle className="h-3 w-3" />
                    )}
                    {chk.label}
                  </span>
                ))}
              </div>

              {validationErrors.length === 0 ? (
                <div className="flex items-start gap-2.5 text-xs text-emerald-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <div>
                    <div className="font-semibold">Passes M1-A Schema Pre-Check (Exit 0)</div>
                    <div className="mt-0.5 text-zinc-400">
                      Save with <code className="text-zinc-200">chmod 600</code> inside a{' '}
                      <code className="text-zinc-200">0700</code> directory, then run{' '}
                      <code className="text-amber-300">infraguard validate</code>.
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
          }
        >
          <YamlCodeBlock yaml={generatedYaml} keyPrefix="builder" />
        </CodeWindow>
      </div>
    </section>
  );
}
