import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, ShieldCheck, Clock, CheckCircle2, ChevronRight } from 'lucide-react';
import { PIPELINE_NODES } from '../data/infraguard';

export function ArchitecturePipeline() {
  const [selectedId, setSelectedId] = useState<string>(PIPELINE_NODES[0].id);
  const selected = PIPELINE_NODES.find((n) => n.id === selectedId) ?? PIPELINE_NODES[0];

  return (
    <section id="architecture" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-500">
              <Layers className="h-3.5 w-3.5" />
              <span>ARCHITECTURE &amp; TRUST BOUNDARIES</span>
            </div>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              Single-Gate Network Isolation
            </h2>
            <p className="mt-2 max-w-2xl text-secondary">
              Only one package (<code className="text-emerald-500">internal/netguard</code>, M1-C)
              is ever permitted to import <code className="text-primary">net</code>. Select any
              stage along the rail to inspect its boundary and controls.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-emerald-500 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Active in M1-A
            </span>
            <span className="inline-flex items-center gap-1.5 text-cyan-500 font-medium">
              <span className="h-2 w-2 rounded-full bg-cyan-500" />
              Planned (M1-B / M1-C)
            </span>
          </div>
        </div>

        {/* Asymmetric Split Rail + Inspector */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 items-start">
          {/* Left Vertical Interactive Rail (5 cols) */}
          <div className="relative space-y-2.5 lg:col-span-5">
            {PIPELINE_NODES.map((node, index) => {
              const isSelected = node.id === selected.id;
              const isM1A = node.status === 'm1a';

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  className={`group relative flex w-full items-center justify-between rounded-xl border p-4 text-left transition-all duration-200 ${
                    isSelected
                      ? isM1A
                        ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_24px_rgba(16,185,129,0.14)]'
                        : 'border-cyan-500 bg-cyan-500/10 shadow-[0_0_24px_rgba(6,182,212,0.14)]'
                      : 'surface-card hover:border-slate-500/40'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        isSelected
                          ? isM1A
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-cyan-500 text-slate-950'
                          : 'surface-alt text-secondary'
                      }`}
                    >
                      0{index + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-sm font-bold text-primary">
                          {node.title}
                        </h3>
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                            isM1A
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : 'bg-cyan-500/15 text-cyan-500'
                          }`}
                        >
                          {isM1A ? 'M1-A' : node.milestone}
                        </span>
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-secondary">
                        {node.boundary} · {node.pkg}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      isSelected
                        ? 'translate-x-0.5 text-primary'
                        : 'text-muted group-hover:translate-x-0.5'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Sticky Inspector Card (7 cols) */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="surface-card rounded-2xl p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                      selected.status === 'm1a'
                        ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                        : 'border border-cyan-500/40 bg-cyan-500/10 text-cyan-500'
                    }`}
                  >
                    {selected.status === 'm1a' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                    {selected.milestone}
                  </span>
                  <span className="rounded-full px-3 py-1 font-mono text-xs surface-alt text-secondary">
                    {selected.boundary}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-bold text-primary">
                  {selected.title}
                </h3>
                <div className="mt-1 font-mono text-xs text-emerald-500">{selected.pkg}</div>

                <p className="mt-4 text-base leading-relaxed text-secondary">{selected.summary}</p>

                <div className="mt-6 space-y-3">
                  {selected.details.map((detail) => (
                    <div
                      key={detail}
                      className="flex items-start gap-3 rounded-xl px-4 py-3 surface-alt text-sm text-primary"
                    >
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>

                <div
                  className="mt-6 border-t pt-5"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
                    Enforced Controls &amp; ADRs
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {selected.controls.map((ctrl) => (
                      <span
                        key={ctrl}
                        className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs font-medium text-emerald-500"
                      >
                        {ctrl}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
