import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionHeader } from '../components/ui/SectionHeader';
import { usePageMeta } from '../hooks/usePageMeta';

const IMPLEMENTED_CAPABILITIES = [
  '12 CLI commands shipped (`validate`, `plan`, `audit`, `report`, `correlate`, `diff`, `history`, `sbom`, `anchor`, `doctor`, `version`, `help`).',
  'Guarded `netguard` egress with dial-time DNS pinning, IMDS/SSRF blocking, token-bucket rate limits, and live `_infraguard` TXT checks for public `active` scopes.',
  'Cross-layer attack-path synthesis (`correlate`) ranking multi-hop chokepoint fixes while flagging indirect prompt-injection text and masking AI keys.',
  'Dependency-ordered HTML remediation playbooks (`report`) and conservative posture diffing (`diff`) preserving `incomplete` gaps without false resolution.',
  'Offline AWS, Kubernetes, and Docker/host JSON snapshot modules (`infra.snapshot_file` + `max_snapshot_age`) detecting IAM PassRole escalation, hostPath, and exposed AI/vector ports.',
  'Descriptor-relative Linux 5.6+ `ext4` storage (`openat2`/`renameat2`), hash-chained `audit.jsonl`, off-host `ig-anchor-1` receipts, and CycloneDX 1.5 SBOM export.',
] as const;

const OPEN_GATES_AND_BOUNDARIES = [
  'External security adapters (`subfinder`, `amass`, `nmap`, `httpx`, `nuclei`, `gitleaks`) execute inside Linux namespaces only when SHA-256 hashes are pinned in `internal/sandbox/manifest.json` (`entries: []` by default).',
  'Hardware power-loss crash testing beyond `ext4` process-kill tests and full M7–M10 mutation testing remain open before a `v1.0` tag.',
  'Independent third-party human security review (`O-4`) remains open prior to declaring production `v1.0` readiness.',
  'Cloud, cluster, and host checks evaluate exported offline read-only JSON snapshots rather than bundling live cloud/cluster SDKs (`ADR-0001`).',
] as const;

const NOT_THIS_TOOL = [
  'Web Application Firewall (WAF)',
  'SIEM or EDR agent',
  'Intrusion Prevention System (IPS)',
  'Automatic exploitation framework',
  'Automatic remediation engine',
  'Compliance certification authority',
] as const;

export function FeaturesPage() {
  usePageMeta({
    title: 'Features: InfraGuard',
    description:
      'Implemented capabilities across InfraGuard CLI M1–M10 + R1–R3: netguard edge checks, offline cloud and K8s snapshots, cross-layer correlation, conservative diffing, and open pre-v1.0 gates.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Features"
        eyebrow="Complete CLI Capabilities · Pre-v1.0"
        eyebrowTone="emerald"
        title="Full Framework Capabilities & Open Gates"
        description="What runs across all 12 CLI commands today, paired transparently with scanner pinning requirements and open pre-v1.0 verification gates."
        aside={
          <Link
            to="/playground"
            className="keycap-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold active:scale-[0.97]"
          >
            <span>Open Config Playground</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="surface-card cut-panel p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent-emerald">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Implemented on main (M0–M10 + R1–R3)</span>
              </div>
              <ul className="mt-6 space-y-3">
                {IMPLEMENTED_CAPABILITIES.map((item) => (
                  <li
                    key={item}
                    className="surface-alt flex items-start gap-3 rounded-xl px-4 py-3 text-sm text-primary"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="surface-card cut-panel p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-warn/40 bg-warn/10 px-3 py-1 text-xs font-semibold text-accent-amber">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Pre-v1.0 Gates &amp; Execution Rules</span>
              </div>
              <ul className="mt-6 space-y-3">
                {OPEN_GATES_AND_BOUNDARIES.map((item) => (
                  <li
                    key={item}
                    className="surface-alt flex items-start gap-3 rounded-xl px-4 py-3 text-sm text-secondary"
                  >
                    <Clock
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent-amber"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-rule bg-paper-3 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="What InfraGuard is not"
            description="InfraGuard identifies and prioritizes weaknesses across infrastructure layers without automatically mutating production systems."
          />

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {NOT_THIS_TOOL.map((item) => (
              <div
                key={item}
                className="surface-card flex items-center gap-2.5 rounded-xl px-4 py-3.5 text-sm text-secondary"
              >
                <ShieldAlert className="h-4 w-4 shrink-0 text-accent-amber" aria-hidden="true" />
                <span>Not a {item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
