import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Package, ShieldAlert } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { SectionHeader } from '../components/ui/SectionHeader';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePortalMode } from '../context/usePortalMode';

const IMPLEMENTED_TODAY = [
  'Strict single-document YAML v1 parser rejecting anchors, aliases, tags, nulls, duplicate keys, and type coercion.',
  'Kernel-locked directory walk (`openat2` with `RESOLVE_NO_SYMLINKS`) refusing `..`, symlinks, hard links > 1, and `0o022` write bits.',
  'Startup environment gate (B7) refusing `GODEBUG`, `SSL_CERT_FILE`, and `SSL_CERT_DIR` before reading files.',
  'Scope canonicalization (IDNA2008 hostnames, masked CIDRs, IMDS & transition IPv6 denylist) and explicit baseline grants (`M1-B`).',
  'Implemented CLI commands: `validate`, `plan`, `doctor`, `version`, and `help` with redacted single-writer output.',
  'M1-E-R1 secure storage, narrow evidence validation, and hash-chained audit ledger libraries (awaiting final qualification).',
] as const;

const PLANNED_FEATURES = [
  'Guarded native network layer (`internal/netguard`, M1-C) with DNS pinning, destination policy, and token-bucket rate limits.',
  'Execution supervisor (M1-D) with deadlines, continuous authorization watching, and minimum conclusive coverage gates.',
  'Native read-only checks (M2): DNS (CAA/DNSSEC), Email (SPF/DMARC/DKIM), TLS chains, and HTTP GET / security headers.',
  'Independently qualified Linux sandboxes (M3-S / M4-S) for optional external passive, active, and repository scanners.',
  'Native read-only AWS (M7), Kubernetes (M8), and Docker/host (M9) modules plus signed releases and SBOM (M10).',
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
  const { isM10Preview } = usePortalMode();

  usePageMeta({
    title: 'Features — InfraGuard',
    description:
      'Implemented capabilities in InfraGuard M1-E-R1 vs. planned assessment modules across DNS, TLS, HTTP, cloud, and Kubernetes.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Features"
        eyebrow={isM10Preview ? 'M10 Full Roadmap Preview' : 'Capabilities Matrix'}
        eyebrowTone={isM10Preview ? 'cyan' : 'emerald'}
        title={
          isM10Preview
            ? 'Full Framework Capabilities (M0–M10 Preview)'
            : 'Implemented Foundation & Planned Capabilities'
        }
        description={
          isM10Preview
            ? 'Previewing all gated milestones as active: M1-A/B core, M1-C netguard, M2 native baseline, M3/M4 sandboxed scanners, M6 diff telemetry, and M7–M10 cloud/K8s/signing.'
            : 'A transparent split between what runs today in the CLI/libraries versus capabilities gated behind upcoming security milestones.'
        }
        aside={
          <Link
            to="/playground"
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
          >
            <span>Open Config Playground</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="surface-card rounded-2xl p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#43D9B5]/35 bg-[#43D9B5]/10 px-3 py-1 font-mono text-xs font-semibold text-accent-emerald">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Implemented Today (M1-A / M1-B / M1-E-R1 Libs)</span>
              </div>
              <ul className="mt-6 space-y-3">
                {IMPLEMENTED_TODAY.map((item) => (
                  <li
                    key={item}
                    className="surface-alt flex items-start gap-3 rounded-xl px-4 py-3 text-sm text-primary"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="surface-card rounded-2xl p-6 sm:p-8">
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs font-semibold ${
                  isM10Preview
                    ? 'border-[#43D9B5]/35 bg-[#43D9B5]/10 text-accent-emerald'
                    : 'border-[#60A5FA]/35 bg-[#60A5FA]/10 text-accent-cyan'
                }`}
              >
                {isM10Preview ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Clock className="h-3.5 w-3.5" />
                )}
                <span>
                  {isM10Preview ? 'Active in M10 Preview (M1-C through M10)' : 'Planned (M1-C through M10)'}
                </span>
              </div>
              <ul className="mt-6 space-y-3">
                {PLANNED_FEATURES.map((item) => (
                  <li
                    key={item}
                    className={`surface-alt flex items-start gap-3 rounded-xl px-4 py-3 text-sm ${
                      isM10Preview ? 'text-primary' : 'text-secondary'
                    }`}
                  >
                    {isM10Preview ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald" />
                    ) : (
                      <Package className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" />
                    )}
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section
        className="border-t py-16"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Explicit Boundaries"
            eyebrowTone="amber"
            title="What InfraGuard is NOT"
            description="InfraGuard complements existing engineering and security controls—it never automatically modifies infrastructure or certifies compliance."
          />

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {NOT_THIS_TOOL.map((item) => (
              <div
                key={item}
                className="surface-card flex items-center gap-2.5 rounded-xl px-4 py-3.5 text-sm text-secondary"
              >
                <ShieldAlert className="h-4 w-4 shrink-0 text-accent-amber" />
                <span>Not a {item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
