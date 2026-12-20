import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Lock, ShieldAlert, ShieldCheck, Zap } from 'lucide-react';
import { SectionHeader } from './ui/SectionHeader';

interface ChainNode {
  id: string;
  step: string;
  layer: string;
  title: string;
  detail: string;
  severity: 'Critical' | 'High' | 'Chokepoint';
}

interface AttackScenario {
  id: string;
  label: string;
  chokepointAction: string;
  chokepointIdx: number;
  brokenSummary: string;
  exposedSummary: string;
  nodes: ChainNode[];
  standaloneMiss: string;
  infraguardProof: string;
}

const SCENARIOS: AttackScenario[] = [
  {
    id: 'cloud-chain',
    label: 'Edge to Cluster Escalation',
    chokepointAction: 'Enforce PassRole boundary and IMDSv2',
    chokepointIdx: 2,
    exposedSummary: '4 connected hops reach internal cluster workloads and vector store.',
    brokenSummary: 'Chokepoint #1 applied: 2 downstream hops isolated immediately.',
    standaloneMiss:
      'Separate TLS, secret, IAM, and Kubernetes tools report 140 unrelated flat rows without showing which single fix severs the path.',
    infraguardProof:
      'Cross-layer correlation ranks one chokepoint first, verifies snapshot freshness, and proves closure via conservative diff.',
    nodes: [
      {
        id: 'edge',
        step: '01',
        layer: 'Public Edge',
        title: 'API gateway lacks HSTS',
        detail: 'Weak ingress header & stale TLS config',
        severity: 'High',
      },
      {
        id: 'repo',
        step: '02',
        layer: 'Source Repo',
        title: 'Leaked AWS key token',
        detail: 'Gitleaks redacted key in config history',
        severity: 'High',
      },
      {
        id: 'iam',
        step: '03',
        layer: 'AWS Snapshot',
        title: 'Wildcard PassRole + IMDSv1',
        detail: 'Single chokepoint enabling lateral escalation',
        severity: 'Chokepoint',
      },
      {
        id: 'k8s',
        step: '04',
        layer: 'Kubernetes + AI',
        title: 'hostPath + port 6333 open',
        detail: 'Unrestricted node volume & vector database',
        severity: 'Critical',
      },
    ],
  },
  {
    id: 'ai-defense',
    label: 'AI Surface & Prompt Defense',
    chokepointAction: 'Restrict inference port & quarantine banner',
    chokepointIdx: 1,
    exposedSummary: 'Public AI inference port & poisoned banner threaten triage pipeline.',
    brokenSummary: 'Exposure isolated and untrusted override strings quarantined.',
    exposedSuffix: '',
    standaloneMiss:
      'Traditional scanners blindly copy HTTP banners or K8s annotations containing hidden LLM override instructions into triage reports.',
    infraguardProof:
      'Detects exposed ports (11434, 8000, 6333), flags prompt-injection payloads during correlation, and masks AI provider keys.',
    nodes: [
      {
        id: 'scan',
        step: '01',
        layer: 'Exposed AI Service',
        title: 'Ollama / Qdrant unauthed',
        detail: 'Ports 11434 and 6333 reachable externally',
        severity: 'Critical',
      },
      {
        id: 'quarantine',
        step: '02',
        layer: 'Redaction Gate',
        title: 'Banner prompt injection',
        detail: 'Chokepoint flags instruction-override text',
        severity: 'Chokepoint',
      },
      {
        id: 'keys',
        step: '03',
        layer: 'AI Secret Hygiene',
        title: 'sk-proj / sk-ant masked',
        detail: 'Provider credentials stripped before write',
        severity: 'High',
      },
      {
        id: 'anchor',
        step: '04',
        layer: 'Tamper Proof',
        title: 'Anchored ext4 ledger',
        detail: 'Clean findings sealed with ig-anchor-1',
        severity: 'High',
      },
    ],
  } as AttackScenario & { exposedSuffix?: string },
];

export function AttackPathVisualizer() {
  const shouldReduceMotion = useReducedMotion();
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id);
  const [chokepointApplied, setChokepointApplied] = useState<boolean>(false);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];

  const handleScenarioSwitch = (id: string) => {
    setScenarioId(id);
    setChokepointApplied(false);
  };

  return (
    <section id="attack-path" className="scroll-mt-20 border-t border-rule bg-paper-2 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            title="Break an entire attack chain with one fix"
            description="Attackers connect minor flaws across domains, secrets, cloud roles, and clusters. Test how a single chokepoint isolates downstream exposure."
          />

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Attack chain scenarios"
              className="surface-alt flex items-center gap-1 rounded-lg p-1"
            >
              {SCENARIOS.map((s) => {
                const active = s.id === scenario.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleScenarioSwitch(s.id)}
                    className={`min-h-[38px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-[transform,color,background-color] duration-150 ease-out active:scale-[0.97] ${
                      active
                        ? 'bg-accent text-accent-ink shadow-xs'
                        : 'text-secondary hover:text-primary'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Interactive Signal Canvas */}
        <div className="cut-panel mt-8 overflow-hidden p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-rule pb-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5 text-xs font-medium">
              {chokepointApplied ? (
                <>
                  <ShieldCheck className="h-4 w-4 text-accent-emerald" aria-hidden="true" />
                  <span className="text-accent-emerald">{scenario.brokenSummary}</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="h-4 w-4 text-accent-rose" aria-hidden="true" />
                  <span className="text-accent-rose">{scenario.exposedSummary}</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setChokepointApplied((p) => !p)}
              aria-pressed={chokepointApplied}
              className={`inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap px-4 py-2 text-xs font-semibold transition-[transform,background-color,border-color] duration-150 ease-out active:scale-[0.97] ${
                chokepointApplied ? 'keycap-secondary text-primary' : 'keycap-primary'
              }`}
            >
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {chokepointApplied ? 'Reset Exposed Chain' : `Apply Fix: ${scenario.chokepointAction}`}
              </span>
            </button>
          </div>

          {/* 4-Node Connected Signal Chain */}
          <div className="mt-7 grid gap-4 md:grid-cols-4 md:gap-3">
            {scenario.nodes.map((node, idx) => {
              const isChokepoint = idx === scenario.chokepointIdx;
              const isBlocked = chokepointApplied && idx > scenario.chokepointIdx;
              const isSecuredNode = chokepointApplied && isChokepoint;

              return (
                <div key={`${scenario.id}-${node.id}`} className="relative flex flex-col">
                  {/* Connector line on desktop between nodes */}
                  {idx < scenario.nodes.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-3 top-1/2 hidden h-0.5 w-3 -translate-y-1/2 md:block"
                    >
                      <span
                        className={`block h-full w-full transition-colors duration-300 ${
                          chokepointApplied && idx >= scenario.chokepointIdx
                            ? 'bg-accent/35'
                            : 'bg-danger'
                        }`}
                      />
                    </div>
                  )}

                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0.9, y: 4 }}
                    animate={{
                      opacity: isBlocked ? 0.45 : 1,
                      y: 0,
                      scale: isSecuredNode ? 1.01 : 1,
                    }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
                    }
                    className={`flex h-full flex-col justify-between rounded-lg border p-4 transition-colors duration-200 ${
                      isSecuredNode
                        ? 'border-accent bg-accent/10'
                        : isBlocked
                          ? 'border-rule bg-paper'
                          : isChokepoint
                            ? 'border-warn/60 bg-warn/10'
                            : 'border-danger/45 bg-paper'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-secondary">{node.layer}</span>
                        {isSecuredNode ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-accent-emerald">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Isolated</span>
                          </span>
                        ) : isBlocked ? (
                          <span className="inline-flex items-center gap-1 font-medium text-muted">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            <span>Blocked</span>
                          </span>
                        ) : isChokepoint ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-accent-amber">
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Chokepoint</span>
                          </span>
                        ) : (
                          <span className="font-semibold text-accent-rose">{node.severity}</span>
                        )}
                      </div>

                      <h3 className="mt-3 font-display text-base font-semibold text-primary">
                        {node.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-secondary">{node.detail}</p>
                    </div>

                    <div className="mt-4 border-t border-rule pt-2.5 text-xs text-muted">
                      Hop {node.step} of 04
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>

          {/* Outcome Comparison */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${scenario.id}-${chokepointApplied ? 'fixed' : 'open'}`}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={
                shouldReduceMotion ? { duration: 0 } : { duration: 0.18, ease: [0.16, 1, 0.3, 1] }
              }
              className="mt-6 grid gap-4 border-t border-rule pt-5 md:grid-cols-2"
            >
              <div>
                <div className="text-xs font-semibold text-muted">Why flat lists fall short</div>
                <p className="mt-1 max-w-[60ch] text-xs leading-relaxed text-secondary sm:text-sm">
                  {scenario.standaloneMiss}
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-accent-emerald">
                  What InfraGuard gives your team
                </div>
                <p className="mt-1 max-w-[60ch] text-xs leading-relaxed text-primary sm:text-sm">
                  {scenario.infraguardProof}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
