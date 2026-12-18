import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortalMode } from '../context/usePortalMode';

interface ContractClause {
  id: string;
  lineNo: string;
  yamlLine: string;
  indent?: number;
  lineY: number;
  pkg: string;
  gate: string;
  title: string;
  guarantee: string;
  refusalRule: string;
  tone: 'accent' | 'cloud' | 'warn';
}

const CONTRACT_CLAUSES: ContractClause[] = [
  {
    id: 'version',
    lineNo: '01',
    yamlLine: 'version: 1',
    lineY: 36,
    pkg: 'internal/config',
    gate: 'M1-A Accepted',
    title: 'Strict schema header with zero type coercion',
    guarantee:
      'Rejects unknown keys, duplicate keys, YAML anchors, multi-document streams, and implicit string-to-bool coercions before constructing any plan.',
    refusalRule: 'Exit 2 when schema version != 1 or unknown keys are supplied.',
    tone: 'accent',
  },
  {
    id: 'activity',
    lineNo: '02',
    yamlLine: 'activity: baseline',
    indent: 1,
    lineY: 96,
    pkg: 'internal/authz',
    gate: 'M1-B / M10 Preview',
    title: 'Explicit activity gate separated from passive config parsing',
    guarantee:
      'Only declared activities supported by the running milestone compile into an immutable ExecutionPlan. Unqualified modes abort prior to initialization.',
    refusalRule: 'Exit 6 in M1-E-R1 for active, passive, or repository modes until M2+ qualification.',
    tone: 'cloud',
  },
  {
    id: 'network',
    lineNo: '03',
    yamlLine: 'network: public',
    indent: 1,
    lineY: 132,
    pkg: 'internal/authz',
    gate: 'M1-B Accepted',
    title: 'Public scope vs. explicit private-network grant boundary',
    guarantee:
      'Public targets bind solely to public DNS/TLS/HTTP baseline metadata. Private RFC1918 CIDRs or internal namespaces require an external grant file checksum match.',
    refusalRule: 'Exit 6 if network: private lacks valid grants_file and grant_id.',
    tone: 'warn',
  },
  {
    id: 'domains',
    lineNo: '04',
    yamlLine: 'domains: ["example.com"]',
    indent: 2,
    lineY: 192,
    pkg: 'internal/config + planner',
    gate: 'M1-A / M1-C Contract',
    title: 'Canonical hostname normalization & SSRF denylist',
    guarantee:
      'Strips ambiguous URLs, schemes, ports, raw IP literals inside host fields, link-local metadata endpoints (169.254.169.254), and oversized FQDN payloads.',
    refusalRule: 'Exit 2 on URL syntax, raw IP in domains, or cloud metadata hostnames.',
    tone: 'accent',
  },
  {
    id: 'modules',
    lineNo: '05',
    yamlLine: 'modules: [dns, email, tls, http]',
    indent: 1,
    lineY: 228,
    pkg: 'internal/planner',
    gate: 'M1-B Accepted',
    title: 'Allow-listed native & planned module selection',
    guarantee:
      'Empty module arrays, duplicate adapters, or out-of-scope modules fail schema compilation. The binary enforces 0 net / 0 exec imports in offline releases.',
    refusalRule: 'Exit 2 if module list is empty or contains unknown capability identifiers.',
    tone: 'cloud',
  },
];

export function YamlContractBinder() {
  const { isM10Preview } = usePortalMode();
  const [selectedId, setSelectedId] = useState<string>('activity');
  const active = CONTRACT_CLAUSES.find((c) => c.id === selectedId) ?? CONTRACT_CLAUSES[0];

  const strokeColor =
    active.tone === 'warn'
      ? 'var(--color-terminal-warn)'
      : active.tone === 'cloud'
        ? 'var(--color-terminal-cloud)'
        : 'var(--color-terminal-accent)';

  return (
    <section className="border-t border-rule bg-paper-3 py-18">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
              How config keys map to Go checks
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-secondary sm:text-base">
              Pick a line in the sample YAML to trace which Go package reads it, what rule it
              checks, and which exit code fires when validation fails.
            </p>
          </div>
          <Link
            to="/playground"
            className="keycap-secondary inline-flex items-center gap-2 self-start whitespace-nowrap px-4 py-2.5 text-xs font-medium"
          >
            <span>Open YAML Playground</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid items-stretch gap-0 lg:grid-cols-12">
          {/* Left Graphite Code Pane */}
          <div className="code-surface cut-panel overflow-hidden lg:col-span-5">
            <div className="code-header flex items-center justify-between px-4 py-2.5 text-xs">
              <code className="text-terminal-ink">example-audit.yaml</code>
              <span className="text-terminal-muted">Interactive binding selector</span>
            </div>

            <div role="tablist" aria-label="YAML contract lines" className="divide-y divide-rule-code font-mono text-xs">
              {CONTRACT_CLAUSES.map((clause) => {
                const isSelected = clause.id === active.id;
                const indentPad = clause.indent === 2 ? 'pl-8' : clause.indent === 1 ? 'pl-4' : '';
                return (
                  <button
                    key={clause.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedId(clause.id)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                      isSelected ? 'bg-code-header text-terminal-ink' : 'text-terminal-muted hover:text-terminal-ink'
                    }`}
                  >
                    <span className="tabular-nums w-5 shrink-0 text-code-lineno">{clause.lineNo}</span>
                    <span className={`${indentPad} flex-1 truncate ${isSelected ? 'font-semibold text-terminal-accent' : ''}`}>
                      {clause.yamlLine}
                    </span>
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        isSelected ? 'bg-accent' : 'bg-rule-code'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}

              <div className="flex items-center gap-3 bg-code px-4 py-2.5 text-terminal-muted">
                <span className="tabular-nums w-5 shrink-0 text-code-lineno">06</span>
                <span className="pl-4">artifacts_dir: ~/.infraguard/runs</span>
              </div>
            </div>
          </div>

          {/* Middle Orthogonal Elbow Connector */}
          <div className="hidden items-center justify-center lg:col-span-2 lg:flex">
            <svg
              viewBox="0 0 180 264"
              className="h-64 w-full"
              aria-hidden="true"
            >
              {CONTRACT_CLAUSES.map((clause) => {
                const activeLine = clause.id === active.id;
                const d = `M 0 ${clause.lineY} L 76 ${clause.lineY} L 104 132 L 180 132`;
                return (
                  <g key={clause.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke="var(--color-rule-2)"
                      strokeWidth="1"
                      strokeOpacity={activeLine ? 0.15 : 0.45}
                    />
                    {activeLine && (
                      <>
                        <motion.path
                          key={clause.id}
                          d={d}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth="2"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        />
                        <circle cx="4" cy={clause.lineY} r="3.5" fill={strokeColor} />
                        <circle cx="176" cy="132" r="3.5" fill={strokeColor} />
                      </>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Runtime Specification Panel */}
          <div className="cut-panel mt-4 flex flex-col justify-between p-6 lg:col-span-5 lg:mt-0">
            <motion.div
              key={`${active.id}-${isM10Preview ? 'm10' : 'cur'}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-4">
                <code className="font-mono text-xs font-semibold text-accent-emerald">{active.pkg}</code>
                <span className="surface-alt rounded px-2.5 py-1 text-xs font-medium text-accent-cyan">
                  {isM10Preview && active.id === 'activity' ? 'M10 Preview: active/passive enabled' : active.gate}
                </span>
              </div>

              <h3 className="mt-4 font-display text-xl font-semibold text-primary">{active.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-secondary">{active.guarantee}</p>
            </motion.div>

            <div className="surface-alt mt-6 flex items-start gap-2.5 rounded-lg p-3.5 text-xs">
              {active.tone === 'warn' ? (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-accent-rose" aria-hidden="true" />
              ) : (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-emerald" aria-hidden="true" />
              )}
              <div>
                <div className="font-semibold text-primary">Fail-Closed Boundary Trigger</div>
                <div className="mt-0.5 font-mono text-secondary">{active.refusalRule}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
