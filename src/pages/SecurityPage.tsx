import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionHeader } from '../components/ui/SectionHeader';
import { AUTHZ_MATRIX } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

const SECURITY_PRINCIPLES = [
  {
    title: 'Authorization Is Separate from Configuration',
    body: 'Valid YAML grants zero permission to contact private, active, or internal scopes. Private baseline and active checks require explicit grant windows and approval SHA-256 digests; active public scopes also enforce live _infraguard DNS TXT ownership proof.',
  },
  {
    title: 'Immutable Per-Run Binding (`authz.Run`)',
    body: 'Every audit opens an immutable Run handle re-checking clock monotonicity, grant expiration, and file digests before each check. Revocation, edits, or clock rollbacks cancel running checks immediately.',
  },
  {
    title: 'Tamper-Evident ext4 Ledger & Off-Host Anchor',
    body: 'Each run writes hash-chained events to `audit.jsonl` under Linux 5.6+ `openat2`/`renameat2` `ext4` storage. Because local hash chaining alone cannot defeat full-directory rewrites, `infraguard anchor` exports `ig-anchor-1` receipts off-host.',
  },
  {
    title: 'Bounded Evidence, Redaction & Prompt Quarantine',
    body: 'Evidence checks reject unbounded dumps, mask credentials and AI keys (`sk-proj-*`, `sk-ant-*`, `hf_*`), and flag indirect prompt-injection text during correlation (`correlate`).',
  },
] as const;

const DESIGN_LIMITATIONS = [
  'Authorization is attested, not proven: a false declaration or forged approval document stored with filesystem access passes offline digest verification.',
  'Per-process rate limits apply per InfraGuard invocation; concurrent runs targeting the same host add up.',
  'External binary adapters (`subfinder`, `amass`, `nmap`, `httpx`, `nuclei`, `gitleaks`) stay disabled until SHA-256 digests are pinned in `internal/sandbox/manifest.json` (`entries: []` by default) and user namespaces are available.',
  'Cloud, Kubernetes, and host checks (`aws-*`, `k8s-*`, `docker-daemon`, `host-*`) evaluate exported offline JSON snapshots (`infra.snapshot_file`), degrading to `SKIPPED connector_unavailable` or `snapshot_stale` if missing or expired.',
  'Durable `audit` storage was process-kill tested on `ext4`; hardware power-loss tests, full M7–M10 mutation depth, and external human security review (`O-4`) remain open prior to `v1.0`.',
  'Go runtime fatal panics outside recovered handlers bypass `output.Sink` redaction and exit 2.',
] as const;

export function SecurityPage() {
  usePageMeta({
    title: 'Security & Threat Model: InfraGuard',
    description:
      'InfraGuard authorization vs. configuration model, netguard pinning, ext4 audit anchoring, prompt-injection controls, and open pre-v1.0 gates.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Security"
        eyebrow="Authorization, Containment & Open v1.0 Gates"
        eyebrowTone="emerald"
        title="Why Trust InfraGuard and Its Exact Limits"
        description="Honest threat-model boundaries matching docs/LIMITATIONS.md: what InfraGuard enforces by construction, and what stays explicitly out of scope."
        aside={
          <Link
            to="/architecture"
            className="surface-card inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary hover:border-accent/45 active:scale-[0.97]"
          >
            <span>Inspect Trust Pipeline</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      {/* Core Security Pillars */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-2">
            {SECURITY_PRINCIPLES.map((p) => (
              <div key={p.title} className="surface-card cut-panel p-6">
                <div className="flex items-center gap-2.5 font-display text-lg font-bold text-primary">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-accent-emerald" aria-hidden="true" />
                  <span>{p.title}</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-secondary">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Authorization Matrix */}
      <section
        className="border-t py-16"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="AUTHORIZATION-MODEL"
            eyebrowTone="cyan"
            title="Activity & Network Authorization Matrix"
            description="Every target class and activity binds to explicit authorization requirements before sockets or snapshots open."
          />

          <div className="surface-card mt-8 overflow-hidden rounded-2xl">
            <div tabIndex={0} className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-rule text-muted">
                    <th className="px-5 py-3.5 font-medium">Activity</th>
                    <th className="px-5 py-3.5 font-medium">Network</th>
                    <th className="px-5 py-3.5 font-medium">Status</th>
                    <th className="px-5 py-3.5 font-medium">Authorization requirement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {AUTHZ_MATRIX.map((row) => (
                    <tr key={`${row.activity}-${row.network}`} className="align-top">
                      <td className="px-5 py-3.5 font-semibold text-primary">{row.activity}</td>
                      <td className="px-5 py-3.5 font-mono text-secondary">{row.network}</td>
                      <td className="px-5 py-3.5">
                        <span className="inline-block rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent-emerald">
                          {row.state}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-secondary">{row.requirement}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Known Limitations & Vulnerability Reporting */}
      <section className="border-t border-rule py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeader
                title="Documented Limitations and Open Pre-v1.0 Risks"
                description="Explicit constraints tracked in docs/LIMITATIONS.md before formal v1.0 release."
              />
              <ul className="mt-6 space-y-3">
                {DESIGN_LIMITATIONS.map((lim) => (
                  <li
                    key={lim}
                    className="surface-card flex items-start gap-3 rounded-xl px-4 py-3 text-xs leading-relaxed text-secondary"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent-amber" aria-hidden="true" />
                    <span>{lim}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="surface-card cut-panel p-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-accent-rose">
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  <span>Vulnerability Disclosure (SECURITY.md)</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold text-primary">
                  Pre-v1.0 Security Policy
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-secondary">
                  InfraGuard CLI on main is a pre-v1.0 candidate awaiting external security review
                  (O-4). GitHub private vulnerability reporting (Decision O-2) gates public release.
                </p>

                <div className="surface-alt mt-4 space-y-2 rounded-xl p-4 text-xs text-secondary">
                  <div className="flex items-center gap-2 font-semibold text-primary">
                    <Lock className="h-3.5 w-3.5 text-accent-amber" aria-hidden="true" />
                    <span>Disclosure Rules</span>
                  </div>
                  <p>
                    Do not disclose vulnerabilities in public GitHub issues, and never include real
                    third-party data or live secrets.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
