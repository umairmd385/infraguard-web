import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Ban, AlertOctagon, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { CONFIG_SCENARIOS, RESOURCE_LIMITS } from '../data/infraguard';
import { CodeWindow, YamlCodeBlock } from './ui/CodeWindow';
import { SectionHeader } from './ui/SectionHeader';

const THREAT_CLASS_MAP: Record<string, string> = {
  'valid-baseline': 'BASELINE · SCHEMA + PATH OK',
  'unknown-key': 'CWE-20 · STRICT SCHEMA REJECT',
  'missing-grant': 'CWE-284 · EXPLICIT AUTHZ GATE',
  'cloud-metadata': 'CWE-918 · SSRF / IMDS BLOCK',
  'hostile-env': 'CWE-426 · TRUST ROOT GUARD',
};

export function ConfigSimulator() {
  const [selectedId, setSelectedId] = useState<string>(CONFIG_SCENARIOS[0].id);
  const scenario = CONFIG_SCENARIOS.find((s) => s.id === selectedId) ?? CONFIG_SCENARIOS[0];

  const badgeStyles = {
    ok: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    invalid: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    unauthorized: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    unmet: 'border-purple-500/40 bg-purple-500/15 text-purple-300',
  }[scenario.exitKind];

  const ExitIcon = {
    ok: CheckCircle2,
    invalid: AlertOctagon,
    unauthorized: Ban,
    unmet: ShieldAlert,
  }[scenario.exitKind];

  const cliCommand = `${scenario.envPrefix ?? ''}./bin/infraguard validate --config "$HOME/infraguard-config/audit.yaml"`;

  return (
    <section
      id="simulator"
      className="scroll-mt-20 border-b py-18"
      style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Interactive Refusal Scenarios"
          eyebrowTone="amber"
          title="Strict YAML & Bounded Diagnostics"
          description="Select an input edge case to inspect exact stdout/stderr lines, blocked parser gates, and deterministic exit codes."
          rightSlot={
            <Link
              to="/setup#config-builder"
              className="surface-card inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:border-amber-500/45 hover:text-accent-amber"
            >
              <span>Test Custom YAML in Builder</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        {/* Scenario Selector Tabs */}
        <div role="tablist" aria-label="Config validation scenarios" className="mt-8 flex flex-wrap gap-2">
          {CONFIG_SCENARIOS.map((item) => {
            const active = item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs transition-all ${
                  active
                    ? 'border-amber-500 bg-amber-500/15 font-semibold text-primary shadow-[0_0_20px_rgba(245,158,11,0.12)]'
                    : 'surface-card font-medium text-secondary hover:text-primary'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    item.exitCode === 0
                      ? 'bg-emerald-400'
                      : item.exitCode === 3
                        ? 'bg-rose-400'
                        : item.exitCode === 6
                          ? 'bg-purple-400'
                          : 'bg-amber-400'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Split IDE Window + Execution Result */}
        <AnimatePresence mode="wait">
          <motion.div
            key={scenario.id}
            role="tabpanel"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="mt-6 grid gap-6 lg:grid-cols-12"
          >
            {/* Left: Syntax-Highlighted Numbered YAML */}
            <CodeWindow
              className="lg:col-span-6"
              showTrafficLights
              title="$HOME/infraguard-config/audit.yaml"
              badge={<span className="font-mono text-[11px] text-zinc-400">ADR-0005</span>}
              copyText={scenario.yaml}
              copyLabel="Copy YAML"
            >
              <YamlCodeBlock yaml={scenario.yaml} keyPrefix={scenario.id} />
            </CodeWindow>

            {/* Right: Binary Output */}
            <CodeWindow
              className="lg:col-span-6"
              title={
                <span className="text-zinc-400">
                  Gate: <strong className="text-zinc-100">{scenario.stageBlocked}</strong>
                </span>
              }
              badge={
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${badgeStyles}`}
                >
                  <ExitIcon className="h-3.5 w-3.5" />
                  {scenario.badge}
                </span>
              }
              copyText={cliCommand}
              copyLabel="Copy Cmd"
              footer={
                <div className="space-y-1.5">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                    {THREAT_CLASS_MAP[scenario.id] ?? 'SECURITY GATE'}
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-300">{scenario.explanation}</p>
                </div>
              }
            >
              <div className="p-5 font-mono text-xs leading-relaxed">
                <div className="break-all text-zinc-300">
                  <span className="select-none text-amber-400">$ </span>
                  {scenario.envPrefix && (
                    <span className="text-purple-300">{scenario.envPrefix}</span>
                  )}
                  ./bin/infraguard validate --config "$HOME/infraguard-config/audit.yaml"
                </div>

                <div className="mt-4 space-y-1.5">
                  {scenario.stdout.map((line) => (
                    <div key={line} className="text-emerald-300">
                      {line}
                    </div>
                  ))}
                  {scenario.stderr.map((line) => (
                    <div key={line} className="text-rose-300">
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </CodeWindow>
          </motion.div>
        </AnimatePresence>

        {/* Structural Resource Limits Strip */}
        <div className="mt-10">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-secondary">
              Enforced Structural &amp; Runtime Caps
            </h3>
            <span className="font-mono text-[11px] text-muted">Hard bounds · Exit 2 on breach</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {RESOURCE_LIMITS.map((limit) => (
              <div key={limit.label} className="surface-card rounded-xl p-4">
                <div className="text-xs text-secondary">{limit.label}</div>
                <div className="tabular-nums mt-1 font-mono text-lg font-bold text-primary">
                  {limit.value}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-accent-amber">
                  {limit.scope}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
