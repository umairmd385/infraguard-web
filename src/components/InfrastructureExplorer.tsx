import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, CheckCircle2, Globe, Lock, FolderGit2 } from 'lucide-react';
import { INFRA_CATEGORIES } from '../data/infraguard';
import { SectionHeader } from './ui/SectionHeader';

export function InfrastructureExplorer() {
  const [selectedId, setSelectedId] = useState<string>(INFRA_CATEGORIES[0].id);
  const selected = INFRA_CATEGORIES.find((c) => c.id === selectedId) ?? INFRA_CATEGORIES[0];

  const AuthIcon = selected.authTier.startsWith('External')
    ? Globe
    : selected.authTier.startsWith('Repository')
      ? FolderGit2
      : Lock;

  return (
    <section
      id="infrastructure-explorer"
      className="scroll-mt-20 border-t border-rule bg-paper py-18"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title="Target layers and authorization tiers"
          description="Select a layer to inspect native netguard checks, sandboxed adapters, offline JSON snapshot modules, and grant requirements."
        />

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          {/* Ruled Layer Index */}
          <div
            role="tablist"
            aria-label="Infrastructure assessment categories"
            className="divide-y divide-rule border border-rule bg-paper-2 lg:col-span-5"
          >
            {INFRA_CATEGORIES.map((cat, idx) => {
              const active = cat.id === selected.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedId(cat.id)}
                  className={`relative flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.985] ${
                    active ? 'bg-paper-3 text-primary' : 'text-secondary hover:bg-paper-3/60 hover:text-primary'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="infra-tab-bar"
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-y-0 left-0 w-0.5 bg-accent"
                    />
                  )}
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="tabular-nums font-mono text-xs text-muted">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate font-display text-sm font-semibold">{cat.name}</span>
                  </div>
                  <span className="tabular-nums shrink-0 text-xs font-medium text-muted">
                    {cat.milestone}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Specification Deck */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                role="tabpanel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="cut-panel p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-emerald">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {selected.milestone} implemented in CLI
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-secondary">
                    <AuthIcon className="h-3.5 w-3.5 text-accent-emerald" aria-hidden="true" />
                    {selected.authTier}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-semibold text-primary">
                  {selected.name}
                </h3>
                <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-secondary">
                  {selected.summary}
                </p>

                <div className="mt-6">
                  <div className="text-xs font-semibold text-muted">Assessment capabilities</div>
                  <ul className="mt-3 divide-y divide-rule border-y border-rule">
                    {selected.capabilities.map((cap) => (
                      <li key={cap} className="flex items-start gap-2.5 py-2.5 text-sm text-primary">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan"
                          aria-hidden="true"
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="surface-alt mt-6 p-4">
                  <div className="text-xs font-semibold text-muted">Implementation approach</div>
                  <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                    {selected.approach}
                  </p>
                </div>

                <div className="mt-5 flex items-start gap-2.5 border-l-2 border-warn bg-warn/10 px-4 py-3 text-xs text-accent-amber">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Containment boundary: Cloud, cluster, and host modules evaluate verified
                    offline JSON snapshots (degrading to SKIPPED connector_unavailable if missing),
                    external adapters require pinned manifest hashes, and discovery never grants
                    internal access.
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
