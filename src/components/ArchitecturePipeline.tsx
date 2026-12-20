import { useState, type KeyboardEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Layers, ShieldCheck, CheckCircle2, ChevronRight, Lock } from 'lucide-react';
import { PIPELINE_NODES } from '../data/infraguard';
import { SectionHeader } from './ui/SectionHeader';

const VERIFIED_BOUNDARIES = [
  'DNS pinning & IMDS denylist strictly enforced inside `internal/netguard`',
  'All external adapters bounded by Linux `M3-S` / `M4-S` sandboxes + egress proxy',
  'Audit ledger events hash-chained on `ext4` and verified off-host via `ig-anchor-1`',
  'Detached Ed25519 signatures paired with CycloneDX 1.5 SBOMs (`infraguard sbom`)',
];

export function ArchitecturePipeline() {
  const shouldReduceMotion = useReducedMotion();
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
          title="End-to-End Trust Boundary Pipeline"
          description={
            <>
              Click any component to inspect its security responsibilities, containment guarantees,
              and enforced controls. Only <code className="text-accent-cyan">internal/netguard</code>{' '}
              opens native outbound sockets.
            </>
          }
          rightSlot={
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-accent-emerald">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
                Implemented in CLI (M0–M10 + R1–R3)
              </span>
            </div>
          }
        />

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
          {/* Left Interactive Rail */}
          <div
            role="tablist"
            aria-label="Execution boundary pipeline stages"
            aria-orientation="vertical"
            onKeyDown={handleRailKeyDown}
            className="relative space-y-2.5 lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-7 left-[33px] top-7 w-px bg-rule"
            />

            {PIPELINE_NODES.map((node, index) => {
              const isSelected = node.id === selected.id;

              return (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(node.id)}
                  className={`group relative flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors active:scale-[0.985] ${
                    isSelected ? 'border-accent bg-accent/10' : 'surface-card hover:border-rule-2'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="pipeline-active-rail"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }
                      }
                      aria-hidden="true"
                      className="absolute bottom-2 left-0 top-2 w-0.5 bg-accent"
                    />
                  )}
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`tabular-nums relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        isSelected ? 'bg-accent text-accent-ink' : 'surface-alt text-secondary'
                      }`}
                    >
                      0{index + 1}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-sm font-bold text-primary">
                          {node.title}
                        </h3>
                        <span className="rounded border border-accent/40 bg-accent/12 px-1.5 py-0.5 text-xs font-medium text-accent-emerald">
                          {node.milestone.split(' ')[0]}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-secondary">
                        <span>{node.boundary}</span>{' '}
                        <code className="text-muted">{node.pkg}</code>
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none ${
                      isSelected
                        ? 'translate-x-0.5 text-primary'
                        : 'text-muted group-hover:translate-x-0.5'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Sticky Inspector */}
          <div className="space-y-5 lg:sticky lg:top-24 lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                role="tabpanel"
                initial={shouldReduceMotion ? false : { opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, x: -8 }}
                transition={
                  shouldReduceMotion ? { duration: 0 } : { duration: 0.16, ease: [0.16, 1, 0.3, 1] }
                }
                className="cut-panel p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded border border-accent/40 bg-accent/12 px-2.5 py-1 text-xs font-semibold text-accent-emerald">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {selected.milestone}
                  </span>
                  <span className="surface-alt rounded px-2.5 py-1 text-xs text-secondary">
                    {selected.boundary}
                  </span>
                  <span className="tabular-nums ml-auto hidden items-center gap-1 text-xs text-muted sm:inline-flex">
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    Component {PIPELINE_NODES.findIndex((n) => n.id === selected.id) + 1} of{' '}
                    {PIPELINE_NODES.length}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-semibold text-primary">
                  {selected.title}
                </h3>
                <div className="mt-1 font-mono text-xs text-accent-emerald">{selected.pkg}</div>

                <p className="mt-4 text-base leading-relaxed text-secondary">{selected.summary}</p>

                <ul className="mt-6 divide-y divide-rule border-y border-rule">
                  {selected.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-3 py-3 text-sm text-primary">
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald"
                        aria-hidden="true"
                      />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 border-t border-rule pt-5">
                  <div className="text-xs font-semibold text-muted">Enforced controls and ADRs</div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {selected.controls.map((ctrl) => (
                      <span
                        key={ctrl}
                        className="rounded border border-accent/30 bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent-emerald"
                      >
                        {ctrl}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Runtime & Supply Chain Guarantees */}
            <div className="surface-alt p-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-accent-emerald">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Verified runtime containment &amp; supply chain guarantees</span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {VERIFIED_BOUNDARIES.map((item) => (
                  <div
                    key={item}
                    className="border border-rule bg-paper-2 px-3 py-2 font-mono text-xs text-secondary"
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
