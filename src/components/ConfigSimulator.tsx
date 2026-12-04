import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TerminalSquare, ShieldAlert, CheckCircle2, Ban, AlertOctagon } from 'lucide-react';
import { CONFIG_SCENARIOS, RESOURCE_LIMITS } from '../data/infraguard';

function YamlLine({ line, lineNo }: { line: string; lineNo: number }) {
  const commentIdx = line.indexOf('#');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';
  const colonIdx = codePart.indexOf(':');

  return (
    <div className="flex gap-4 leading-6">
      <span className="w-5 shrink-0 select-none text-right font-mono text-[11px] text-slate-600">
        {lineNo}
      </span>
      <span className="font-mono text-xs whitespace-pre">
        {colonIdx > 0 && !codePart.trimStart().startsWith('-') ? (
          <>
            <span className="text-cyan-300">{codePart.slice(0, colonIdx)}</span>
            <span className="text-slate-500">:</span>
            <span className="text-emerald-300">{codePart.slice(colonIdx + 1)}</span>
          </>
        ) : (
          <span className="text-emerald-300">{codePart}</span>
        )}
        {commentPart && <span className="text-slate-500 italic">{commentPart}</span>}
      </span>
    </div>
  );
}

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

  const yamlLines = scenario.yaml.split('\n');

  return (
    <section
      id="simulator"
      className="border-y py-20"
      style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1 font-mono text-xs text-amber-500">
              <TerminalSquare className="h-3.5 w-3.5" />
              <span>FAIL-CLOSED CONFIG &amp; EXIT PRECEDENCE</span>
            </div>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              Strict YAML &amp; Bounded Diagnostics
            </h2>
            <p className="mt-2 max-w-2xl text-secondary">
              Inspect real M1-A refusal behavior across schema typos, missing grants, blocked cloud
              metadata resolvers, and hostile environment variables.
            </p>
          </div>
        </div>

        {/* Scenario Selector Tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {CONFIG_SCENARIOS.map((item) => {
            const active = item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all ${
                  active
                    ? 'border-emerald-500 bg-emerald-500/15 text-primary shadow-[0_0_20px_rgba(16,185,129,0.16)] font-semibold'
                    : 'surface-card text-secondary hover:text-primary'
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
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mt-6 grid gap-6 lg:grid-cols-12"
          >
            {/* Left: Syntax-Highlighted Numbered YAML */}
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#060A13] shadow-xl lg:col-span-6">
              <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#0B111F] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
                  <span className="ml-2 font-mono text-xs text-slate-300">
                    $HOME/infraguard-config/audit.yaml
                  </span>
                </div>
                <span className="font-mono text-[11px] text-slate-500">ADR-0005</span>
              </div>
              <div className="overflow-x-auto p-5">
                {yamlLines.map((line, i) => (
                  <YamlLine key={`${scenario.id}-${i}`} line={line} lineNo={i + 1} />
                ))}
              </div>
            </div>

            {/* Right: Binary Output */}
            <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-[#060A13] shadow-xl lg:col-span-6">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#0B111F] px-4 py-3">
                  <span className="font-mono text-xs text-slate-400">
                    Gate: <strong className="text-slate-200">{scenario.stageBlocked}</strong>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${badgeStyles}`}
                  >
                    <ExitIcon className="h-3.5 w-3.5" />
                    {scenario.badge}
                  </span>
                </div>

                <div className="p-5 font-mono text-xs leading-relaxed">
                  <div className="text-slate-400">
                    <span className="text-emerald-400">$</span>{' '}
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
              </div>

              <div className="border-t border-slate-800/80 bg-[#0A101E] px-5 py-4">
                <p className="text-xs leading-relaxed text-slate-300">{scenario.explanation}</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Structural Resource Limits Strip */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RESOURCE_LIMITS.map((limit) => (
            <div key={limit.label} className="surface-card rounded-xl p-4">
              <div className="text-xs text-secondary">{limit.label}</div>
              <div className="mt-1 font-mono text-lg font-bold text-primary">{limit.value}</div>
              <div className="mt-0.5 font-mono text-[11px] text-emerald-500">{limit.scope}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
