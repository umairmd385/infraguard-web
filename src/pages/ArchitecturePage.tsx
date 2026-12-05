import { Link } from 'react-router-dom';
import { ArrowRight, Ban, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { ArchitecturePipeline } from '../components/ArchitecturePipeline';
import { TrustedPathDiagram } from '../components/TrustedPathDiagram';
import { SectionHeader } from '../components/ui/SectionHeader';
import { BLOCKED_CLOUD_ENDPOINTS } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';

export function ArchitecturePage() {
  usePageMeta({
    title: 'Trust Architecture — InfraGuard',
    description:
      'Explore InfraGuard trust boundaries (B7, B1, B5), single-gate netguard isolation, TOCTOU-resistant openat2 directory traversal, and denylisted cloud metadata endpoints.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Architecture"
        eyebrow="Trust Boundaries · B7 / B1 / B5"
        eyebrowTone="amber"
        title="Zero-Trust Execution Architecture"
        description={
          <>
            InfraGuard separates untrusted inputs from execution through strict kernel gates. In{' '}
            <strong className="text-primary">M1-A</strong>, zero network or subprocess packages are
            linked; only <code className="text-accent-cyan">internal/netguard</code> (M1-C) will
            ever import <code className="text-primary">net</code>.
          </>
        }
        aside={
          <div className="flex flex-wrap gap-2">
            <a
              href="#architecture"
              className="surface-card rounded-xl px-3.5 py-2 font-mono text-xs text-secondary transition-colors hover:border-amber-500/40 hover:text-primary"
            >
              Pipeline Rail
            </a>
            <a
              href="#path-walk"
              className="surface-card rounded-xl px-3.5 py-2 font-mono text-xs text-secondary transition-colors hover:border-amber-500/40 hover:text-primary"
            >
              openat2 Walk
            </a>
            <a
              href="#cloud-denylist"
              className="surface-card rounded-xl px-3.5 py-2 font-mono text-xs text-secondary transition-colors hover:border-amber-500/40 hover:text-primary"
            >
              IMDS Denylist
            </a>
          </div>
        }
      />

      {/* Interactive 6-Stage Pipeline */}
      <ArchitecturePipeline />

      {/* ADR-0012 Kernel Path Walk */}
      <section
        id="path-walk"
        className="scroll-mt-20 border-t py-18"
        style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <TrustedPathDiagram />
        </div>
      </section>

      {/* Cloud Metadata Denylist & Pure Netaddr Guard */}
      <section
        id="cloud-denylist"
        className="scroll-mt-20 border-t py-18"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="internal/netaddr · ADR-0010"
            eyebrowTone="cyan"
            title="Unconditional Cloud Metadata & Transition Denylist"
            description="Address classification runs with 100% unit test coverage and zero net package imports—blocking SSRF resolver targets before any socket code exists."
          />

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="surface-card rounded-2xl p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-primary">
                  Denylisted Metadata Endpoints
                </h3>
                <span className="font-mono text-xs text-accent-rose">Always Blocked (Exit 2)</span>
              </div>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {BLOCKED_CLOUD_ENDPOINTS.map((ip) => (
                  <div
                    key={ip}
                    className="surface-alt flex items-center justify-between rounded-xl px-3.5 py-2.5 font-mono text-xs"
                  >
                    <span className="text-primary">{ip}</span>
                    <Ban className="h-3.5 w-3.5 text-accent-rose" />
                  </div>
                ))}
              </div>
            </div>

            <div className="surface-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
              <div>
                <h3 className="font-display text-lg font-bold text-primary">
                  Additional Parser Refusals
                </h3>
                <div className="mt-4 space-y-3">
                  {[
                    'Transition IPv6 forms blocked (NAT64, 6to4, Teredo, ISATAP)',
                    'DNS over TLS port 853 explicitly rejected on custom resolvers',
                    'Legacy inet_aton octal/hex/integer hostnames rejected before IDNA',
                  ].map((rule) => (
                    <div
                      key={rule}
                      className="surface-alt flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-xs text-secondary"
                    >
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald" />
                      <span>{rule}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="mt-6 flex items-center justify-between border-t pt-4"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span className="font-mono text-xs text-muted">Next Page</span>
                <Link
                  to="/simulator"
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent-amber hover:underline"
                >
                  <span>Config &amp; Exit Simulator</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
