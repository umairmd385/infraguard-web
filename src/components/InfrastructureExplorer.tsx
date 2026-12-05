import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, ShieldAlert, CheckCircle2, Globe, Lock, FolderGit2 } from 'lucide-react';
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
      className="scroll-mt-20 border-t py-18"
      style={{ backgroundColor: 'var(--bg-surface-alt)', borderColor: 'var(--border-subtle)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Planned Assessment Coverage"
          eyebrowTone="cyan"
          title="Explore your infrastructure"
          description="Interactive concept — select an infrastructure layer to inspect its planned assessment scope, implementation approach, and required authorization boundary."
        />

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-12">
          {/* Category Selector */}
          <div
            role="tablist"
            aria-label="Infrastructure assessment categories"
            className="grid gap-2 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1"
          >
            {INFRA_CATEGORIES.map((cat) => {
              const active = cat.id === selected.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedId(cat.id)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                    active
                      ? 'border-[#43D9B5] bg-[#43D9B5]/10 text-primary shadow-[0_0_20px_rgba(67,217,181,0.1)]'
                      : 'surface-card text-secondary hover:border-[#354A66] hover:text-primary'
                  }`}
                >
                  <span className="font-display text-sm font-semibold">{cat.name}</span>
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[10px] ${
                      active
                        ? 'bg-[#43D9B5]/20 font-semibold text-accent-emerald'
                        : 'surface-alt text-muted'
                    }`}
                  >
                    {cat.milestone}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Detail Panel */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                role="tabpanel"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16 }}
                className="surface-card rounded-2xl p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/35 bg-blue-400/10 px-3 py-1 font-mono text-xs font-semibold text-accent-cyan">
                    <Clock className="h-3.5 w-3.5" />
                    {selected.milestone} · Planned
                  </span>
                  <span className="surface-alt inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs text-secondary">
                    <AuthIcon className="h-3.5 w-3.5 text-accent-emerald" />
                    {selected.authTier}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-bold text-primary">
                  {selected.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary">{selected.summary}</p>

                <div className="mt-6">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
                    Planned Assessment Capabilities
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {selected.capabilities.map((cap) => (
                      <div
                        key={cap}
                        className="surface-alt flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm text-primary"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" />
                        <span>{cap}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="surface-alt mt-6 rounded-xl p-4">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-muted">
                    Implementation Approach
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-secondary">
                    {selected.approach}
                  </p>
                </div>

                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-xs text-accent-amber">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Not currently available in this build. Requires milestone implementation and
                    independent qualification. Discovering external assets never grants internal or
                    repository access.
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
