import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, CheckCircle2, Lock, Cpu, FileCheck2, ShieldAlert } from 'lucide-react';
import { CopyButton } from './ui/CopyButton';

type Mode = 'doctor' | 'validate' | 'plan' | 'refuse';
type MeshNode = 'b1' | 'b7' | 'core' | 's11' | 's09';

const TERMINAL_MODES: Record<
  Mode,
  {
    cmd: string;
    exitCode: number;
    badge: string;
    isRefusal?: boolean;
    activeNodes: MeshNode[];
    lines: { text: string; tone: 'ok' | 'muted' | 'accent' | 'warn' | 'err' }[];
  }
> = {
  doctor: {
    cmd: './bin/infraguard doctor',
    exitCode: 0,
    badge: 'KERNEL PROBE',
    activeNodes: ['b7', 'core', 's09'],
    lines: [
      { text: 'ok   platform: linux/amd64', tone: 'ok' },
      { text: 'ok   openat2 without symlinks: available', tone: 'ok' },
      { text: 'ok   rename without replace: available', tone: 'ok' },
      { text: 'ok   file ownership and mode: available', tone: 'ok' },
      { text: 'external dependencies: none declared, none executed', tone: 'muted' },
      { text: 'scope: probes ran in a temporary directory only', tone: 'muted' },
      {
        text: 'not qualified by doctor: external scanner sandbox (M3-S)',
        tone: 'warn',
      },
    ],
  },
  validate: {
    cmd: './bin/infraguard validate --config "$HOME/infraguard-config/example.yaml"',
    exitCode: 0,
    badge: 'STRICT SCHEMA',
    activeNodes: ['b1', 'core', 's11'],
    lines: [
      {
        text: 'configuration valid: activity=baseline network=public domains=1 cidrs=0 modules=dns,email,tls,http',
        tone: 'ok',
      },
      {
        text: 'authorization: no grant required; permission rests on your declared scope',
        tone: 'accent',
      },
      {
        text: 'Not verified: domain control, destination addresses, resolver, reachability.',
        tone: 'muted',
      },
      { text: 'No assessment was performed; this build cannot perform one.', tone: 'warn' },
    ],
  },
  plan: {
    cmd: './bin/infraguard plan --config "$HOME/infraguard-config/example.yaml"',
    exitCode: 0,
    badge: 'OFFLINE PLAN',
    activeNodes: ['b1', 'core', 's11'],
    lines: [
      { text: 'PLAN ONLY: nothing was contacted and no name was resolved', tone: 'accent' },
      { text: 'project example-audit environment production', tone: 'muted' },
      { text: 'run activity=baseline network=public modules=dns,email,tls,http', tone: 'ok' },
      { text: 'target domain example.com', tone: 'ok' },
      { text: 'limit concurrency=2 max_targets=100 tcp_per_second=2 http_per_second=2', tone: 'muted' },
      { text: 'policy fail_on=high min_confidence=medium min_conclusive_ratio=0.8', tone: 'muted' },
    ],
  },
  refuse: {
    cmd: 'SSL_CERT_FILE=/tmp/rogue-ca.pem ./bin/infraguard doctor',
    exitCode: 6,
    badge: 'B7 REFUSAL',
    isRefusal: true,
    activeNodes: ['b7', 'core'],
    lines: [
      {
        text: 'refusing to start: environment variable SSL_CERT_FILE must not be set',
        tone: 'err',
      },
      {
        text: 'boundary B7 aborted before filesystem probe or config open',
        tone: 'warn',
      },
      {
        text: 'redaction guarantee: hostile env value omitted from stderr',
        tone: 'muted',
      },
    ],
  },
};

export function HeroGraphic() {
  const [mode, setMode] = useState<Mode>('doctor');
  const active = TERMINAL_MODES[mode];
  const isActive = (node: MeshNode) => active.activeNodes.includes(node);
  const coreColor = active.isRefusal ? '#FB7185' : '#43D9B5';

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div
        className={`pointer-events-none absolute -inset-6 rounded-3xl blur-3xl transition-colors duration-300 ${
          active.isRefusal
            ? 'bg-gradient-to-tr from-rose-500/18 via-blue-500/10 to-transparent'
            : 'bg-gradient-to-tr from-[#43D9B5]/14 via-[#60A5FA]/10 to-transparent'
        }`}
      />

      <div className="code-surface relative overflow-hidden rounded-2xl shadow-[0_24px_70px_rgba(2,6,14,0.65)]">
        {/* Reactive SVG Capability Mesh Header */}
        <div className="relative h-48 overflow-hidden border-b border-[#26364B] bg-[#060B13] px-5 py-3">
          <svg
            viewBox="0 0 560 200"
            className="h-full w-full"
            aria-label="InfraGuard fail-closed verification mesh diagram"
          >
            <defs>
              <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={coreColor} stopOpacity="0.22" />
                <stop offset="65%" stopColor="#60A5FA" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#060B13" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="beamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.25" />
                <stop offset="50%" stopColor="#43D9B5" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.25" />
              </linearGradient>
              <linearGradient id="refuseBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.25" />
                <stop offset="50%" stopColor="#FB7185" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.25" />
              </linearGradient>
            </defs>

            <circle cx="280" cy="100" r="140" fill="url(#coreGlow)" />
            <motion.circle
              cx="280"
              cy="100"
              r="82"
              fill="none"
              stroke={coreColor}
              strokeOpacity="0.18"
              strokeWidth="1"
              strokeDasharray="6 6"
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '280px 100px' }}
            />
            <motion.circle
              cx="280"
              cy="100"
              r="58"
              fill="none"
              stroke="#60A5FA"
              strokeOpacity="0.2"
              strokeWidth="1.2"
              strokeDasharray="3 5"
              animate={{ rotate: -360 }}
              transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '280px 100px' }}
            />

            <path
              d="M 128 56 L 226 100"
              stroke="url(#beamGrad)"
              strokeOpacity={isActive('b1') ? 1 : 0.2}
              strokeWidth={isActive('b1') ? 2 : 1.2}
              fill="none"
            />
            <path
              d="M 128 144 L 226 100"
              stroke={active.isRefusal ? 'url(#refuseBeamGrad)' : 'url(#beamGrad)'}
              strokeOpacity={isActive('b7') ? 1 : 0.2}
              strokeWidth={isActive('b7') ? 2 : 1.2}
              fill="none"
            />
            <path
              d="M 334 100 L 432 56"
              stroke="url(#beamGrad)"
              strokeOpacity={isActive('s11') ? 1 : 0.2}
              strokeWidth={isActive('s11') ? 2 : 1.2}
              fill="none"
            />
            <path
              d="M 334 100 L 432 144"
              stroke="url(#beamGrad)"
              strokeOpacity={isActive('s09') ? 1 : 0.2}
              strokeWidth={isActive('s09') ? 2 : 1.2}
              fill="none"
            />

            {isActive('b1') && (
              <motion.circle
                r="3.2"
                fill="#43D9B5"
                animate={{ cx: [128, 226], cy: [56, 100], opacity: [0, 1, 0] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}
            {isActive('b7') && (
              <motion.circle
                r="3.2"
                fill={active.isRefusal ? '#FB7185' : '#60A5FA'}
                animate={{
                  cx: active.isRefusal ? [128, 214] : [128, 226],
                  cy: active.isRefusal ? [144, 105] : [144, 100],
                  opacity: [0, 1, 0],
                }}
                transition={{ duration: 1.7, repeat: Infinity, delay: 0.2, ease: 'easeInOut' }}
              />
            )}
            {isActive('s11') && (
              <motion.circle
                r="3.2"
                fill="#43D9B5"
                animate={{ cx: [334, 432], cy: [100, 56], opacity: [0, 1, 0] }}
                transition={{ duration: 1.9, repeat: Infinity, delay: 0.6, ease: 'easeInOut' }}
              />
            )}
            {isActive('s09') && (
              <motion.circle
                r="3.2"
                fill="#60A5FA"
                animate={{ cx: [334, 432], cy: [100, 144], opacity: [0, 1, 0] }}
                transition={{ duration: 1.9, repeat: Infinity, delay: 0.8, ease: 'easeInOut' }}
              />
            )}

            <g transform="translate(22, 36)" opacity={isActive('b1') ? 1 : 0.42}>
              <rect
                width="106"
                height="40"
                rx="8"
                fill="#111C2D"
                stroke={isActive('b1') ? '#43D9B5' : '#26364B'}
                strokeWidth={isActive('b1') ? 1.5 : 1}
              />
              <text x="53" y="17" textAnchor="middle" fill="#9FB0C7" fontSize="9" fontFamily="JetBrains Mono">
                B1 · CONFIG
              </text>
              <text x="53" y="30" textAnchor="middle" fill="#43D9B5" fontSize="10" fontFamily="JetBrains Mono">
                openat2 + plan
              </text>
            </g>

            <g transform="translate(22, 124)" opacity={isActive('b7') ? 1 : 0.42}>
              <rect
                width="106"
                height="40"
                rx="8"
                fill="#111C2D"
                stroke={active.isRefusal ? '#FB7185' : isActive('b7') ? '#60A5FA' : '#26364B'}
                strokeWidth={isActive('b7') ? 1.5 : 1}
              />
              <text x="53" y="17" textAnchor="middle" fill="#9FB0C7" fontSize="9" fontFamily="JetBrains Mono">
                B7 · HOST ENV
              </text>
              <text
                x="53"
                y="30"
                textAnchor="middle"
                fill={active.isRefusal ? '#FB7185' : '#60A5FA'}
                fontSize="10"
                fontFamily="JetBrains Mono"
              >
                {active.isRefusal ? 'SSL_CERT_FILE!' : 'kernel 5.6+'}
              </text>
            </g>

            <g transform="translate(226, 51)">
              <rect
                width="108"
                height="98"
                rx="16"
                fill="#0D1626"
                stroke={coreColor}
                strokeOpacity="0.65"
                strokeWidth="1.5"
              />
              <path
                d="M54 16L78 25.5V43C78 58 68 70 54 75C40 70 30 58 30 43V25.5L54 16Z"
                fill="#111C2D"
                stroke={coreColor}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M54 31L66.1 38V52L54 59L41.9 52V38Z"
                fill={coreColor}
                fillOpacity="0.14"
                stroke={active.isRefusal ? '#FDA4AF' : '#93C5FD'}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M54 45L41.9 38M54 45L66.1 38M54 45V59"
                stroke={active.isRefusal ? '#FDA4AF' : '#93C5FD'}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <circle cx="54" cy="45" r="2.2" fill="#E5EDF8" />
              <text x="54" y="90" textAnchor="middle" fill="#E5EDF8" fontSize="9.5" fontFamily="JetBrains Mono">
                {active.isRefusal ? 'ABORTED' : 'FAIL-CLOSED'}
              </text>
            </g>

            <g transform="translate(432, 36)" opacity={isActive('s11') ? 1 : 0.42}>
              <rect
                width="106"
                height="40"
                rx="8"
                fill="#111C2D"
                stroke={isActive('s11') ? '#43D9B5' : '#26364B'}
                strokeWidth={isActive('s11') ? 1.5 : 1}
              />
              <text x="53" y="17" textAnchor="middle" fill="#9FB0C7" fontSize="9" fontFamily="JetBrains Mono">
                S11 · SINK
              </text>
              <text x="53" y="30" textAnchor="middle" fill="#43D9B5" fontSize="10" fontFamily="JetBrains Mono">
                redact + cap
              </text>
            </g>

            <g transform="translate(432, 124)" opacity={isActive('s09') ? 1 : 0.42}>
              <rect
                width="106"
                height="40"
                rx="8"
                fill="#111C2D"
                stroke={isActive('s09') ? '#60A5FA' : '#26364B'}
                strokeWidth={isActive('s09') ? 1.5 : 1}
              />
              <text x="53" y="17" textAnchor="middle" fill="#9FB0C7" fontSize="9" fontFamily="JetBrains Mono">
                S09 · BINARY
              </text>
              <text x="53" y="30" textAnchor="middle" fill="#60A5FA" fontSize="10" fontFamily="JetBrains Mono">
                0 net / 0 exec
              </text>
            </g>
          </svg>

          <div
            className={`absolute left-3.5 top-3 flex items-center gap-2 rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
              active.isRefusal
                ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                : 'border-[#43D9B5]/35 bg-[#43D9B5]/10 text-[#43D9B5]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                active.isRefusal ? 'bg-rose-400' : 'bg-[#43D9B5]'
              }`}
            />
            <span>{active.badge}</span>
          </div>
          <div
            className={`tabular-nums absolute right-3.5 top-3 flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
              active.exitCode === 0
                ? 'border-[#43D9B5]/35 bg-[#43D9B5]/10 text-[#43D9B5]'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
            }`}
          >
            {active.isRefusal ? (
              <ShieldAlert className="h-3 w-3 text-rose-400" />
            ) : (
              <Lock className="h-3 w-3 text-[#43D9B5]" />
            )}
            <span>EXIT {active.exitCode}</span>
          </div>
        </div>

        {/* Mode Switcher Bar */}
        <div className="code-header flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5 text-[#43D9B5]" />
            <span className="font-mono text-xs text-[#9FB0C7]">Implemented CLI</span>
          </div>
          <div className="flex items-center gap-2">
            <div
              role="tablist"
              aria-label="CLI command preview"
              className="flex items-center gap-1 rounded-lg bg-[#080E18] p-1"
            >
              {(['doctor', 'validate', 'plan', 'refuse'] as Mode[]).map((m) => {
                const isSelected = mode === m;
                const isRefuseTab = m === 'refuse';
                return (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setMode(m)}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-all ${
                      isSelected
                        ? isRefuseTab
                          ? 'border-rose-500/50 bg-rose-500/20 font-semibold text-rose-300'
                          : 'border-[#43D9B5]/45 bg-[#43D9B5]/15 font-semibold text-[#43D9B5]'
                        : 'border-transparent text-[#9FB0C7] hover:text-[#E5EDF8]'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
            <CopyButton text={active.cmd} label="Copy" />
          </div>
        </div>

        {/* Terminal Body */}
        <div className="min-h-[192px] bg-[#060B13] p-4 font-mono text-xs leading-relaxed">
          <div className="mb-3 flex items-center gap-2 text-[#E5EDF8]">
            <span className="select-none text-[#43D9B5]">$</span>
            <span className="break-all">{active.cmd}</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-1.5"
            >
              {active.lines.map((line, idx) => {
                const color =
                  line.tone === 'ok'
                    ? 'text-[#43D9B5]'
                    : line.tone === 'accent'
                      ? 'text-[#60A5FA]'
                      : line.tone === 'warn'
                        ? 'text-amber-300'
                        : line.tone === 'err'
                          ? 'text-rose-300'
                          : 'text-[#9FB0C7]';
                return (
                  <motion.div
                    key={line.text}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className={color}
                  >
                    {line.text}
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mini Spec Strip */}
        <div className="grid grid-cols-3 divide-x divide-[#26364B] border-t border-[#26364B] bg-[#0B1322] text-center">
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-[11px] text-[#9FB0C7]">
              <Cpu className="h-3 w-3 text-[#43D9B5]" />
              <span>Syscall Lock</span>
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-[#E5EDF8]">openat2</div>
          </div>
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-[11px] text-[#9FB0C7]">
              <FileCheck2 className="h-3 w-3 text-[#60A5FA]" />
              <span>Fuzz Tested</span>
            </div>
            <div className="tabular-nums mt-0.5 font-mono text-xs font-semibold text-[#E5EDF8]">
              26.8M+ runs
            </div>
          </div>
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-[11px] text-[#9FB0C7]">
              <CheckCircle2 className="h-3 w-3 text-[#43D9B5]" />
              <span>Traffic Today</span>
            </div>
            <div className="tabular-nums mt-0.5 font-mono text-xs font-semibold text-[#E5EDF8]">
              Zero Network
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
