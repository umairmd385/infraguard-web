import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Ban, AlertOctagon, ShieldAlert } from 'lucide-react';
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
    ok: 'border-[#43D9B5]/40 bg-[#43D9B5]/15 text-[#43D9B5]',
    invalid: 'border-amber-400/40 bg-amber-400/15 text-amber-300',
    unauthorized: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    unmet: 'border-purple-400/40 bg-purple-400/15 text-purple-300',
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
      className="scroll-mt-20 border-y py-18"
      style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Refusal & Diagnostics Simulator"
          eyebrowTone="cyan"
          title="Strict YAML & Deterministic Refusals"
          description="Select an edge case to inspect exact CLI stdout/stderr output, blocked parser gates, and deterministic exit codes."
        />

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
                    ? 'border-[#43D9B5] bg-[#43D9B5]/12 font-semibold text-primary shadow-[0_0_20px_rgba(67,217,181,0.12)]'
                    : 'surface-card font-medium text-secondary hover:text-primary'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    item.exitCode === 0
                      ? 'bg-[#43D9B5]'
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
            <CodeWindow
              className="lg:col-span-6"
              showTrafficLights
              title="$HOME/infraguard-config/audit.yaml"
              badge={<span className="font-mono text-[11px] text-[#9FB0C7]">ADR-0005</span>}
              copyText={scenario.yaml}
              copyLabel="Copy YAML"
            >
              <YamlCodeBlock yaml={scenario.yaml} keyPrefix={scenario.id} />
            </CodeWindow>

            <CodeWindow
              className="lg:col-span-6"
              title={
                <span className="text-[#9FB0C7]">
                  Gate: <strong className="text-[#E5EDF8]">{scenario.stageBlocked}</strong>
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
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#60A5FA]">
                    {THREAT_CLASS_MAP[scenario.id] ?? 'SECURITY GATE'}
                  </div>
                  <p className="text-xs leading-relaxed text-[#9FB0C7]">{scenario.explanation}</p>
                </div>
              }
            >
              <div className="p-5 font-mono text-xs leading-relaxed">
                <div className="break-all text-[#E5EDF8]">
                  <span className="select-none text-[#43D9B5]">$ </span>
                  {scenario.envPrefix && (
                    <span className="text-purple-300">{scenario.envPrefix}</span>
                  )}
                  ./bin/infraguard validate --config "$HOME/infraguard-config/audit.yaml"
                </div>

                <div className="mt-4 space-y-1.5">
                  {scenario.stdout.map((line) => (
                    <div key={line} className="text-[#43D9B5]">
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
                <div className="mt-0.5 font-mono text-[11px] text-accent-emerald">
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
