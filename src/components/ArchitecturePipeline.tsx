import { useState, type KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, ShieldCheck, Clock, CheckCircle2, ChevronRight, Lock, Package } from 'lucide-react';
import { PIPELINE_NODES } from '../data/infraguard';
import { SectionHeader } from './ui/SectionHeader';
import { usePortalMode } from '../context/usePortalMode';

const IMPOSSIBLE_IN_M1A = [
  'No DNS resolution or UDP/TCP sockets (`net` unlinked)',
  'No outbound TLS handshakes (`crypto/tls` unlinked)',
  'No child processes or shell calls (`os/exec` unlinked)',
  'No symlink traversal or `..` path normalization',
];

const VERIFIED_IN_M10 = [
  'DNS pinning & IMDS denylist strictly enforced inside `netguard`',
  'All external adapters bounded by qualified Linux `M3-S` / `M4-S` sandboxes',
  'Audit ledger events hash-chained and verified across every run',
  'Signed multi-arch releases (`cosign`) paired with SPDX 2.3 SBOMs',
];

export function ArchitecturePipeline() {
  const { isM10Preview } = usePortalMode();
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

  const effectiveStatus = (status: 'implemented' | 'library' | 'planned') =>
    isM10Preview ? 'implemented' : status;

  const getStatusBadgeStyle = (status: 'implemented' | 'library' | 'planned') => {
    const resolved = effectiveStatus(status);
    if (resolved === 'implemented') {
      return 'border-[#43D9B5]/40 bg-[#43D9B5]/12 text-accent-emerald';
    }
    if (resolved === 'library') {
      return 'border-amber-400/40 bg-amber-400/12 text-accent-amber';
    }
    return 'border-[#60A5FA]/40 bg-[#60A5FA]/12 text-accent-cyan';
  };

  return (
    <section id="architecture" className="scroll-mt-20 py-18">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Architecture & Trust Boundaries"
          eyebrowTone="emerald"
          title="End-to-End Trust Boundary Pipeline"
          description={
            <>
              Click any component to inspect its security responsibilities, milestone status, and
              enforced contracts. Only <code className="text-accent-cyan">internal/netguard</code>{' '}
              (M1-C) will ever import <code className="text-primary">net</code>.
            </>
          }
          rightSlot={
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-accent-emerald">
                <span className="h-2 w-2 rounded-full bg-[#43D9B5]" />
                {isM10Preview ? 'All 8 Stages Active (M10 Preview)' : 'Implemented CLI'}
              </span>
              {!isM10Preview && (
                <>
                  <span className="inline-flex items-center gap-1.5 font-medium text-accent-amber">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    Library (M1-E-R1)
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-accent-cyan">
                    <span className="h-2 w-2 rounded-full bg-[#60A5FA]" />
                    Planned
                  </span>
                </>
              )}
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
              className="pointer-events-none absolute bottom-7 left-[33px] top-7 w-px bg-gradient-to-b from-[#43D9B5]/45 via-[#60A5FA]/35 to-[#26364B]"
            />

            {PIPELINE_NODES.map((node, index) => {
              const isSelected = node.id === selected.id;
              const resolvedStatus = effectiveStatus(node.status);
              const selectedStyle =
                resolvedStatus === 'implemented'
                  ? 'border-[#43D9B5] bg-[#43D9B5]/10 shadow-[0_0_24px_rgba(67,217,181,0.12)]'
                  : resolvedStatus === 'library'
                    ? 'border-amber-400 bg-amber-400/10 shadow-[0_0_24px_rgba(251,191,36,0.1)]'
                    : 'border-[#60A5FA] bg-[#60A5FA]/10 shadow-[0_0_24px_rgba(96,165,250,0.12)]';

              const badgeBg = isSelected
                ? resolvedStatus === 'implemented'
                  ? 'bg-[#43D9B5] text-[#06131C]'
                  : resolvedStatus === 'library'
                    ? 'bg-amber-400 text-[#06131C]'
                    : 'bg-[#60A5FA] text-[#06131C]'
                : 'surface-alt text-secondary';

              return (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(node.id)}
                  className={`group relative flex w-full items-center justify-between rounded-xl border p-4 text-left transition-all duration-200 ${
                    isSelected ? selectedStyle : 'surface-card hover:border-[#354A66]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="pipeline-active-rail"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      aria-hidden="true"
                      className={`absolute bottom-2 left-0 top-2 w-1 rounded-r-full ${
                        resolvedStatus === 'implemented'
                          ? 'bg-[#43D9B5]'
                          : resolvedStatus === 'library'
                            ? 'bg-amber-400'
                            : 'bg-[#60A5FA]'
                      }`}
                    />
                  )}
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`tabular-nums relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${badgeBg}`}
                    >
                      0{index + 1}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-sm font-bold text-primary">
                          {node.title}
                        </h3>
                        <span
                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium ${getStatusBadgeStyle(node.status)}`}
                        >
                          {isM10Preview ? 'M10 Active' : node.milestone.split(' ')[0]}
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

          {/* Right Sticky Inspector */}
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
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-semibold ${getStatusBadgeStyle(selected.status)}`}
                  >
                    {effectiveStatus(selected.status) === 'implemented' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : effectiveStatus(selected.status) === 'library' ? (
                      <Package className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                    {isM10Preview ? `Active in M10 (${selected.milestone.split(' ')[0]})` : selected.milestone}
                  </span>
                  <span className="surface-alt rounded-full px-3 py-1 font-mono text-xs text-secondary">
                    {selected.boundary}
                  </span>
                  <span className="tabular-nums ml-auto hidden items-center gap-1 font-mono text-[11px] text-muted sm:inline-flex">
                    <Layers className="h-3.5 w-3.5" />
                    Component {PIPELINE_NODES.findIndex((n) => n.id === selected.id) + 1} of{' '}
                    {PIPELINE_NODES.length}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-bold text-primary">
                  {selected.title}
                </h3>
                <div className="mt-1 font-mono text-xs text-accent-emerald">{selected.pkg}</div>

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
                        className="rounded-lg border border-[#43D9B5]/30 bg-[#43D9B5]/10 px-2.5 py-1 font-mono text-xs font-medium text-accent-emerald"
                      >
                        {ctrl}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Compile-Time Isolation Guarantees */}
            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent-emerald">
                <Lock className="h-3.5 w-3.5" />
                <span>
                  {isM10Preview
                    ? 'Verified M10 Runtime & Supply Chain Guarantees'
                    : 'Verified in Current Offline CLI Build'}
                </span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {(isM10Preview ? VERIFIED_IN_M10 : IMPOSSIBLE_IN_M1A).map((item) => (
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
