import { useState, type KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, ShieldCheck, Clock, CheckCircle2, ChevronRight, Lock } from 'lucide-react';
import { PIPELINE_NODES } from '../data/infraguard';
import { SectionHeader } from './ui/SectionHeader';

const IMPOSSIBLE_IN_M1A = [
  'No DNS resolution or UDP/TCP sockets (`net` unlinked)',
  'No outbound TLS handshakes (`crypto/tls` unlinked)',
  'No child processes or shell calls (`os/exec` unlinked)',
  'No symlink traversal or `..` path normalization',
];

export function ArchitecturePipeline() {
  const [selectedId, setSelectedId] = useState<string>(PIPELINE_NODES[0].id);
  const selected = PIPELINE_NODES.find((n) => n.id === selectedId) ?? PIPELINE_NODES[0];

  const handleRailKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const idx = PIPELINE_NODES.findIndex((n) => n.id === selected.id);
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      setSelectedId(PIPELINE_NODES[(idx + 1) % PIPELINE_NODES.length].id);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setSelectedId(PIPELINE_NODES[(idx - 1 + PIPELINE_NODES.length) % PIPELINE_NODES.length].id);
    }
  };

  return (
    <section id="architecture" className="scroll-mt-20 py-18">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Architecture & Trust Boundaries"
          eyebrowTone="amber"
          title="Single-Gate Network Isolation"
          description={
            <>
              Only one package (<code className="text-accent-cyan">internal/netguard</code>,
              M1-C) is ever permitted to import <code className="text-primary">net</code>. Select
              any stage along the rail to inspect its boundary and controls.
            </>
          }
          rightSlot={
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-accent-amber">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Active in M1-A
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-accent-cyan">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                Planned (M1-B / M1-C)
              </span>
            </div>
          }
        />

        {/* Asymmetric Split Rail + Inspector */}
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
          {/* Left Vertical Interactive Rail (5 cols) */}
          <div
            role="tablist"
            aria-label="Execution boundary pipeline stages"
            aria-orientation="vertical"
            onKeyDown={handleRailKeyDown}
            className="relative space-y-2.5 lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-7 left-[33px] top-7 w-px bg-gradient-to-b from-amber-500/45 via-blue-500/35 to-amber-500/45"
            />

            {PIPELINE_NODES.map((node, index) => {
              const isSelected = node.id === selected.id;
              const isM1A = node.status === 'm1a';

              return (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(node.id)}
                  className={`group relative flex w-full items-center justify-between rounded-xl border p-4 text-left transition-all duration-200 ${
                    isSelected
                      ? isM1A
                        ? 'border-amber-500 bg-amber-500/10 shadow-[0_0_24px_rgba(245,158,11,0.12)]'
                        : 'border-blue-500 bg-blue-500/10 shadow-[0_0_24px_rgba(96,165,250,0.12)]'
                      : 'surface-card hover:border-zinc-500/40'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`tabular-nums relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        isSelected
                          ? isM1A
                            ? 'bg-amber-500 text-zinc-950'
                            : 'bg-blue-500 text-zinc-950'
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
                              ? 'bg-amber-500/15 text-accent-amber'
                              : 'bg-blue-500/15 text-accent-cyan'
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
          <div className="space-y-5 lg:sticky lg:top-24 lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                role="tabpanel"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.18 }}
                className="surface-card rounded-2xl p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                      selected.status === 'm1a'
                        ? 'border border-amber-500/40 bg-amber-500/10 text-accent-amber'
                        : 'border border-blue-500/40 bg-blue-500/10 text-accent-cyan'
                    }`}
                  >
                    {selected.status === 'm1a' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                    {selected.milestone}
                  </span>
                  <span className="surface-alt rounded-full px-3 py-1 font-mono text-xs text-secondary">
                    {selected.boundary}
                  </span>
                  <span className="tabular-nums ml-auto hidden items-center gap-1 font-mono text-[11px] text-muted sm:inline-flex">
                    <Layers className="h-3.5 w-3.5" />
                    Stage {PIPELINE_NODES.findIndex((n) => n.id === selected.id) + 1} of{' '}
                    {PIPELINE_NODES.length}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-bold text-primary">
                  {selected.title}
                </h3>
                <div className="mt-1 font-mono text-xs text-accent-amber">{selected.pkg}</div>

                <p className="mt-4 text-base leading-relaxed text-secondary">{selected.summary}</p>

                <div className="mt-6 space-y-3">
                  {selected.details.map((detail) => (
                    <div
                      key={detail}
                      className="surface-alt flex items-start gap-3 rounded-xl px-4 py-3 text-sm text-primary"
                    >
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald" />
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
                        className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-medium text-accent-amber"
                      >
                        {ctrl}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* M1-A Execution Boundary Guarantees */}
            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent-emerald">
                <Lock className="h-3.5 w-3.5" />
                <span>Compile-Time Enforced in M1-A</span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {IMPOSSIBLE_IN_M1A.map((item) => (
                  <div
                    key={item}
                    className="surface-alt rounded-lg px-3 py-2 font-mono text-[11px] text-secondary"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
