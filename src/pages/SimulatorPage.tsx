import { Link } from 'react-router-dom';
import { ArrowRight, Wrench } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { ConfigSimulator } from '../components/ConfigSimulator';
import { ExitCodeMatrix } from '../components/setup/ExitCodeMatrix';
import { SectionHeader } from '../components/ui/SectionHeader';
import { usePageMeta } from '../hooks/usePageMeta';

export function SimulatorPage() {
  usePageMeta({
    title: 'Config & Exit Simulator — InfraGuard',
    description:
      'Simulate InfraGuard M1-A strict YAML validation, structural resource caps, hostile environment refusal, and deterministic exit codes 0 through 7.',
  });

  return (
    <div>
      <PageHeader
        breadcrumb="Simulator"
        eyebrow="Fail-Closed Diagnostics · M1-A"
        eyebrowTone="amber"
        title="Config Simulator & Exit Precedence"
        description="Inspect real M1-A refusal behavior across schema typos, missing grants, blocked cloud metadata resolvers, and hostile environment variables."
        aside={
          <Link
            to="/setup#config-builder"
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all"
          >
            <Wrench className="h-3.5 w-3.5" />
            <span>Open Interactive YAML Builder</span>
          </Link>
        }
      />

      {/* Interactive YAML & CLI Output Simulator + Resource Caps */}
      <ConfigSimulator />

      {/* Deterministic Exit Code Matrix */}
      <section id="exit-codes" className="scroll-mt-20 py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="S13 · Deterministic Outcomes"
            eyebrowTone="amber"
            title="Exit Code Reference & Precedence"
            description="When multiple errors exist, InfraGuard reports the earliest failing boundary in strict precedence order."
            rightSlot={
              <Link
                to="/verification"
                className="surface-card inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:border-amber-500/40 hover:text-accent-amber"
              >
                <span>Verification &amp; Coverage</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <ExitCodeMatrix />

            <div className="surface-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
              <div>
                <h3 className="font-display text-lg font-bold text-primary">
                  Pre-Execution Gate Precedence
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                  Gates execute strictly in order so hostile environments or malformed paths abort
                  before reading configuration or touching targets.
                </p>

                <ol className="mt-5 space-y-2.5">
                  {[
                    { step: '1. CLI Flag & Arg Parsing', code: 'Exit 2' },
                    { step: '2. Startup Env & OS/Arch Check', code: 'Exit 6' },
                    { step: '3. openat2 Path & Strict YAML', code: 'Exit 2' },
                    { step: '4. Grant & Scope Authorization', code: 'Exit 3' },
                    { step: '5. Kernel Syscall Doctor Probes', code: 'Exit 6' },
                  ].map((item) => (
                    <li
                      key={item.step}
                      className="surface-alt flex items-center justify-between rounded-xl px-3.5 py-2.5 font-mono text-xs"
                    >
                      <span className="text-primary">{item.step}</span>
                      <span className="font-semibold text-accent-amber">{item.code}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div
                className="mt-6 border-t pt-4 text-xs text-secondary"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                Recovered goroutine panics and output sink short-writes always terminate with{' '}
                <code className="text-accent-rose">Exit 1</code> without leaking secret values.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
