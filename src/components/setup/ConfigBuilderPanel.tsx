import { useId, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FolderLock,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { CodeWindow, YamlCodeBlock } from '../ui/CodeWindow';
import { buildPlaygroundYaml, validatePlaygroundConfig } from '../../utils/configValidation';
import { usePortalMode } from '../../context/usePortalMode';

const BASELINE_MODULES = ['dns', 'email', 'tls', 'http'] as const;
const M10_EXTRA_MODULES = ['aws-iam', 'k8s-rbac', 'docker-cis', 'repo-secrets'] as const;
type PresetId = 'baseline' | 'resolver' | 'imds' | 'dot853' | 'private' | 'm7-aws' | 'm8-k8s';

export function ConfigBuilderPanel() {
  const baseId = useId();
  const { isM10Preview } = usePortalMode();
  const [projectName, setProjectName] = useState('example-audit');
  const [environment, setEnvironment] = useState('production');
  const [domainsInput, setDomainsInput] = useState('example.com');
  const [cidrsInput, setCidrsInput] = useState('');
  const [network, setNetwork] = useState<'public' | 'private'>('public');
  const [activity, setActivity] = useState<string>('baseline');
  const [modules, setModules] = useState<string[]>(['dns', 'email', 'tls', 'http']);
  const [resolver, setResolver] = useState('');
  const [failOn, setFailOn] = useState('high');
  const [grantsFile, setGrantsFile] = useState('./grants.yaml');
  const [grantId, setGrantId] = useState('GR-2026-001');

  const applyPreset = (preset: PresetId) => {
    if (preset === 'baseline') {
      setProjectName('example-audit');
      setEnvironment('production');
      setDomainsInput('example.com');
      setCidrsInput('');
      setNetwork('public');
      setActivity('baseline');
      setModules(['dns', 'email', 'tls', 'http']);
      setResolver('');
      setFailOn('high');
    } else if (preset === 'resolver') {
      setProjectName('edge-dns-audit');
      setEnvironment('production');
      setDomainsInput('example.com, api.example.com');
      setCidrsInput('');
      setNetwork('public');
      setActivity('baseline');
      setModules(['dns', 'tls']);
      setResolver('127.0.0.1:5353');
      setFailOn('medium');
    } else if (preset === 'imds') {
      setProjectName('ssrf-probe-test');
      setEnvironment('production');
      setDomainsInput('example.com');
      setCidrsInput('');
      setNetwork('public');
      setActivity('baseline');
      setModules(['dns']);
      setResolver('169.254.169.254');
      setFailOn('high');
    } else if (preset === 'dot853') {
      setProjectName('dot-port-test');
      setEnvironment('production');
      setDomainsInput('example.com');
      setCidrsInput('');
      setNetwork('public');
      setActivity('baseline');
      setModules(['dns']);
      setResolver('1.1.1.1:853');
      setFailOn('high');
    } else if (preset === 'm7-aws') {
      setProjectName('aws-prod-posture');
      setEnvironment('production');
      setDomainsInput('api.example.com');
      setCidrsInput('');
      setNetwork('private');
      setActivity('internal');
      setModules(['dns', 'tls', 'aws-iam']);
      setResolver('');
      setFailOn('high');
      setGrantsFile('./grants-aws-ro.yaml');
      setGrantId('GR-AWS-RO-2026');
    } else if (preset === 'm8-k8s') {
      setProjectName('eks-cluster-audit');
      setEnvironment('production');
      setDomainsInput('');
      setCidrsInput('10.42.0.0/16');
      setNetwork('private');
      setActivity('internal');
      setModules(['k8s-rbac', 'docker-cis']);
      setResolver('');
      setFailOn('high');
      setGrantsFile('./grants-k8s-ro.yaml');
      setGrantId('GR-K8S-RO-2026');
    } else {
      setProjectName('corp-internal');
      setEnvironment('staging');
      setDomainsInput('');
      setCidrsInput('10.20.0.0/24');
      setNetwork('private');
      setModules(['dns', 'tls']);
      setResolver('');
      setFailOn('high');
      setGrantsFile('');
      setGrantId('');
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

  const configInput = useMemo(
    () => ({
      projectName,
      environment,
      domains,
      cidrs,
      network,
      activity,
      modules,
      resolver,
      failOn,
      grantsFile,
      grantId,
    }),
    [projectName, environment, domains, cidrs, network, activity, modules, resolver, failOn, grantsFile, grantId]
  );

  const validationErrors = useMemo(
    () => validatePlaygroundConfig(configInput, { allowM10Preview: isM10Preview }),
    [configInput, isM10Preview]
  );
  const errorFor = (field: string) => validationErrors.find((e) => e.field === field);

  const policyChecks = [
    {
      label: 'Schema & Project',
      ok: !errorFor('project.name') && !errorFor('project.environment') && !errorFor('assessment.activity'),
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

  const generatedYaml = useMemo(() => buildPlaygroundYaml(configInput), [configInput]);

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
      hasError ? 'border-danger/70 focus:border-danger' : 'focus:border-accent'
    }`;

  return (
    <section id="config-builder" className="scroll-mt-20 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-cloud/35 bg-cloud/10 px-4 py-3 text-xs leading-relaxed text-primary">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" aria-hidden="true" />
          <span>
            <strong>Client-Side Educational Playground:</strong> Generates illustrative YAML v1
            configurations locally in your browser with zero network requests or target scanning.
            Always validate configurations with the real{' '}
            <code className="text-accent-emerald">infraguard validate</code> and{' '}
            <code className="text-accent-emerald">infraguard plan</code> CLI commands.
          </span>
        </div>

        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold text-primary">
              Configuration Playground
            </h2>
            <p className="mt-1 text-sm text-secondary">
              Explore scope, authorization requirements, and baseline module selection.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset('baseline')}
              className="surface-card inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-secondary transition-colors hover:border-accent/45 hover:text-primary"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Public Baseline</span>
            </button>
            <button
              type="button"
              onClick={() => applyPreset('resolver')}
              className="surface-card rounded-lg px-3 py-1.5 text-xs font-medium text-secondary transition-colors hover:border-cloud/45 hover:text-primary"
            >
              Local Resolver
            </button>
            <button
              type="button"
              onClick={() => applyPreset('imds')}
              className="surface-card inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-accent-rose transition-colors hover:border-danger/50"
            >
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
              <span>Test: IMDS SSRF</span>
            </button>
            <button
              type="button"
              onClick={() => applyPreset('dot853')}
              className="surface-card inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-accent-rose transition-colors hover:border-danger/50"
            >
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
              <span>Test: Port 853 (DoT)</span>
            </button>
            <button
              type="button"
              onClick={() => applyPreset('private')}
              className="surface-card rounded-lg px-3 py-1.5 text-xs font-medium text-accent-amber transition-colors hover:border-warn/50"
            >
              Private (Missing Grant)
            </button>
            {isM10Preview && (
              <>
                <button
                  type="button"
                  onClick={() => applyPreset('m7-aws')}
                  className="surface-card rounded-lg px-3 py-1.5 text-xs font-medium text-accent-cyan transition-colors hover:border-cloud/50"
                >
                  M7 AWS Read-Only
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset('m8-k8s')}
                  className="surface-card rounded-lg px-3 py-1.5 text-xs font-medium text-accent-emerald transition-colors hover:border-accent/50"
                >
                  M8 Kubernetes Cluster
                </button>
              </>
            )}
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

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor={`${baseId}-activity`}
                  className="block font-mono text-xs text-secondary"
                >
                  assessment.activity
                </label>
                <select
                  id={`${baseId}-activity`}
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  className={getInputClass(Boolean(errorFor('assessment.activity')))}
                >
                  <option value="baseline">baseline (implemented)</option>
                  <option value="passive">
                    {isM10Preview ? 'passive (M3 sandbox)' : 'passive (planned M3)'}
                  </option>
                  <option value="active">
                    {isM10Preview ? 'active (M4 grant required)' : 'active (planned M4)'}
                  </option>
                  <option value="repository">
                    {isM10Preview ? 'repository (M4 repo policy)' : 'repository (planned M4)'}
                  </option>
                  {isM10Preview && <option value="internal">internal (M7–M9 cloud/k8s/host)</option>}
                </select>
                {errorFor('assessment.activity') && (
                  <p className="mt-1 font-mono text-[11px] text-accent-rose">
                    {errorFor('assessment.activity')?.message}
                  </p>
                )}
              </div>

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
                  <option value="public">public (declared scope only)</option>
                  <option value="private">private (explicit grant required)</option>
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

            {(network === 'private' ||
              (isM10Preview && ['active', 'repository', 'internal'].includes(activity))) && (
              <div className="grid gap-4 rounded-xl border border-warn/25 bg-warn/5 p-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${baseId}-grants-file`}
                    className="block font-mono text-xs text-secondary"
                  >
                    authorization.grants_file
                  </label>
                  <input
                    id={`${baseId}-grants-file`}
                    type="text"
                    value={grantsFile}
                    onChange={(e) => setGrantsFile(e.target.value)}
                    placeholder="./grants.yaml"
                    className={getInputClass(Boolean(errorFor('authorization')))}
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${baseId}-grant-id`}
                    className="block font-mono text-xs text-secondary"
                  >
                    authorization.grant_id
                  </label>
                  <input
                    id={`${baseId}-grant-id`}
                    type="text"
                    value={grantId}
                    onChange={(e) => setGrantId(e.target.value)}
                    placeholder="GR-2026-001"
                    className={getInputClass(Boolean(errorFor('authorization')))}
                  />
                </div>
              </div>
            )}

            <div>
              <span className="block font-mono text-xs text-secondary">
                assessment.modules ({isM10Preview ? 'M2–M9 preview' : 'baseline'})
              </span>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Assessment modules">
                {(isM10Preview ? [...BASELINE_MODULES, ...M10_EXTRA_MODULES] : BASELINE_MODULES).map(
                  (mod) => {
                  const active = modules.includes(mod);
                  return (
                    <button
                      key={mod}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleModule(mod)}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                        active
                          ? 'border-accent bg-accent/15 font-semibold text-accent-emerald'
                          : 'surface-alt text-secondary hover:text-primary'
                      }`}
                    >
                      {mod}
                    </button>
                  );
                })}
              </div>
              {errorFor('assessment.modules') && (
                <p className="mt-1.5 font-mono text-xs text-accent-rose">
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
                <p className="mt-1 font-mono text-xs text-accent-rose">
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
                <FolderLock className="h-4 w-4 text-terminal-accent" aria-hidden="true" />
                <span>{projectName || 'infraguard'}.yaml</span>
              </span>
            }
            copyText={generatedYaml}
            copyLabel="Copy YAML"
            headerRight={
              <button
                type="button"
                onClick={downloadGeneratedYaml}
                className="btn-primary inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export YAML</span>
              </button>
            }
            footer={
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {policyChecks.map((chk) => (
                    <span
                      key={chk.label}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs ${
                        chk.ok
                          ? 'border-accent/35 bg-accent/10 text-terminal-accent'
                          : 'border-danger/40 bg-danger/15 text-terminal-danger'
                      }`}
                    >
                      {chk.ok ? (
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-3 w-3" aria-hidden="true" />
                      )}
                      {chk.label}
                    </span>
                  ))}
                </div>

                {validationErrors.length === 0 ? (
                  <div className="flex items-start gap-2.5 text-xs text-terminal-accent">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <div>
                      <div className="font-semibold">
                        Passes illustrative browser pre-check (Exit 0 shape)
                      </div>
                      <div className="mt-0.5 text-terminal-muted">
                        Save with <code className="text-terminal-ink">chmod 600</code> inside a{' '}
                        <code className="text-terminal-ink">0700</code> directory and verify with{' '}
                        <code className="text-terminal-accent">infraguard validate</code> and{' '}
                        <code className="text-terminal-cloud">infraguard plan</code>.
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {validationErrors.map((err) => (
                      <div
                        key={`${err.field}-${err.message}`}
                        className="flex items-start gap-2 text-xs text-terminal-danger"
                      >
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-terminal-danger" aria-hidden="true" />
                        <span>
                          <code className="font-semibold text-terminal-danger">{err.field}</code>:{' '}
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
      </div>
    </section>
  );
}
