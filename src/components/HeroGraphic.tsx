import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, CheckCircle2, Lock, Cpu, FileCheck2, ShieldAlert } from 'lucide-react';
import { CopyButton } from './ui/CopyButton';

type Mode = 'doctor' | 'validate' | 'refuse' | 'version';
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
        text: 'not qualified: external scanner sandbox (M3-S)',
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
        text: 'Checked: syntax, schema, limits and the form of names and addresses.',
        tone: 'accent',
      },
      {
        text: 'Not checked: grants, system resolver, DNS, reachability, destination policy.',
        tone: 'muted',
      },
      { text: 'No assessment was performed; this build cannot perform one.', tone: 'warn' },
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
  version: {
    cmd: './bin/infraguard version',
    exitCode: 0,
    badge: 'BUILD INFO',
    activeNodes: ['core', 's09'],
    lines: [
      {
        text: 'infraguard dev revision=8c355c4a017f9eaed5a88dd887df4efee11725f6 go1.27.4 linux/amd64',
        tone: 'accent',
      },
      { text: 'binary imports: no net, no crypto/tls, no os/exec', tone: 'ok' },
      {
        text: 'sha256: c66b3701d208560bfa29b304764872fae7b860253997c6a8a735d00739c4620b',
        tone: 'muted',
      },
    ],
  },
};

export function HeroGraphic() {
  const [mode, setMode] = useState<Mode>('doctor');
  const active = TERMINAL_MODES[mode];
  const isActive = (node: MeshNode) => active.activeNodes.includes(node);
  const coreColor = active.isRefusal ? '#FB7185' : '#F59E0B';

  return (
    <div className="relative mx-auto w-full max-w-xl">
      {/* Subtle warm carbon aura */}
      <div
        className={`pointer-events-none absolute -inset-6 rounded-3xl blur-3xl transition-colors duration-300 ${
          active.isRefusal
            ? 'bg-gradient-to-tr from-rose-500/18 via-amber-500/10 to-transparent'
            : 'bg-gradient-to-tr from-amber-500/16 via-blue-500/8 to-transparent'
        }`}
      />

      <div className="code-surface relative overflow-hidden rounded-2xl shadow-[0_25px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        {/* Reactive SVG Capability Mesh Header */}
        <div className="relative h-48 overflow-hidden border-b border-zinc-800/90 bg-[#0A0B0E] px-5 py-3">
          <svg
            viewBox="0 0 560 200"
            className="h-full w-full"
            aria-label="InfraGuard fail-closed verification mesh diagram"
          >
            <defs>
              <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={coreColor} stopOpacity="0.24" />
                <stop offset="65%" stopColor="#60A5FA" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#0A0B0E" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="beamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.2" />
                <stop offset="50%" stopColor="#FBBF24" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#34D399" stopOpacity="0.25" />
              </linearGradient>
              <linearGradient id="refuseBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.25" />
                <stop offset="50%" stopColor="#FB7185" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.25" />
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
              transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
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
              transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '280px 100px' }}
            />

            {/* Connecting security boundary paths */}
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

            {/* Animated verification packets along active edges */}
            {isActive('b1') && (
              <motion.circle
                r="3.2"
                fill="#FBBF24"
                animate={{ cx: [128, 226], cy: [56, 100], opacity: [0, 1, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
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
                transition={{ duration: 1.6, repeat: Infinity, delay: 0.2, ease: 'easeInOut' }}
              />
            )}
            {isActive('s11') && (
              <motion.circle
                r="3.2"
                fill="#34D399"
                animate={{ cx: [334, 432], cy: [100, 56], opacity: [0, 1, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: 0.6, ease: 'easeInOut' }}
              />
            )}
            {isActive('s09') && (
              <motion.circle
                r="3.2"
                fill="#FBBF24"
                animate={{ cx: [334, 432], cy: [100, 144], opacity: [0, 1, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: 0.8, ease: 'easeInOut' }}
              />
            )}

            {/* Left Input Nodes */}
            <g transform="translate(22, 36)" opacity={isActive('b1') ? 1 : 0.42}>
              <rect
                width="106"
                height="40"
                rx="8"
                fill="#14161B"
                stroke={isActive('b1') ? '#FBBF24' : '#27272A'}
                strokeWidth={isActive('b1') ? 1.5 : 1}
              />
              <text x="53" y="17" textAnchor="middle" fill="#A1A1AA" fontSize="9" fontFamily="JetBrains Mono">
                B1 · CONFIG
              </text>
              <text x="53" y="30" textAnchor="middle" fill="#FBBF24" fontSize="10" fontFamily="JetBrains Mono">
                openat2 walk
              </text>
            </g>

            <g transform="translate(22, 124)" opacity={isActive('b7') ? 1 : 0.42}>
              <rect
                width="106"
                height="40"
                rx="8"
                fill="#14161B"
                stroke={active.isRefusal ? '#FB7185' : isActive('b7') ? '#60A5FA' : '#27272A'}
                strokeWidth={isActive('b7') ? 1.5 : 1}
              />
              <text x="53" y="17" textAnchor="middle" fill="#A1A1AA" fontSize="9" fontFamily="JetBrains Mono">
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

            {/* Center Shield Core */}
            <g transform="translate(226, 51)">
              <rect
                width="108"
                height="98"
                rx="16"
                fill="#13151B"
                stroke={coreColor}
                strokeOpacity="0.7"
                strokeWidth="1.5"
              />
              <path
                d="M54 16L78 25.5V43C78 58 68 70 54 75C40 70 30 58 30 43V25.5L54 16Z"
                fill="#18181B"
                stroke={coreColor}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M54 31L66.1 38V52L54 59L41.9 52V38Z"
                fill={coreColor}
                fillOpacity="0.14"
                stroke={active.isRefusal ? '#FDA4AF' : '#FDE68A'}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M54 45L41.9 38M54 45L66.1 38M54 45V59"
                stroke={active.isRefusal ? '#FDA4AF' : '#FDE68A'}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <circle cx="54" cy="45" r="2.2" fill="#FFFBEB" />
              <text x="54" y="90" textAnchor="middle" fill="#FAFAFA" fontSize="9.5" fontFamily="JetBrains Mono">
                {active.isRefusal ? 'ABORTED' : 'FAIL-CLOSED'}
              </text>
            </g>

            {/* Right Output Nodes */}
            <g transform="translate(432, 36)" opacity={isActive('s11') ? 1 : 0.42}>
              <rect
                width="106"
                height="40"
                rx="8"
                fill="#14161B"
                stroke={isActive('s11') ? '#34D399' : '#27272A'}
                strokeWidth={isActive('s11') ? 1.5 : 1}
              />
              <text x="53" y="17" textAnchor="middle" fill="#A1A1AA" fontSize="9" fontFamily="JetBrains Mono">
                S11 · SINK
              </text>
              <text x="53" y="30" textAnchor="middle" fill="#34D399" fontSize="10" fontFamily="JetBrains Mono">
                redact + cap
              </text>
            </g>

            <g transform="translate(432, 124)" opacity={isActive('s09') ? 1 : 0.42}>
              <rect
                width="106"
                height="40"
                rx="8"
                fill="#14161B"
                stroke={isActive('s09') ? '#FBBF24' : '#27272A'}
                strokeWidth={isActive('s09') ? 1.5 : 1}
              />
              <text x="53" y="17" textAnchor="middle" fill="#A1A1AA" fontSize="9" fontFamily="JetBrains Mono">
                S09 · BINARY
              </text>
              <text x="53" y="30" textAnchor="middle" fill="#FBBF24" fontSize="10" fontFamily="JetBrains Mono">
                0 net / 0 exec
              </text>
            </g>
          </svg>

          {/* Floating live badge */}
          <div
            className={`absolute left-3.5 top-3 flex items-center gap-2 rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
              active.isRefusal
                ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                : 'border-amber-500/35 bg-amber-500/12 text-amber-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                active.isRefusal ? 'bg-rose-400' : 'bg-amber-400'
              }`}
            />
            <span>{active.badge}</span>
          </div>
          <div
            className={`tabular-nums absolute right-3.5 top-3 flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
              active.exitCode === 0
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
            }`}
          >
            {active.isRefusal ? (
              <ShieldAlert className="h-3 w-3 text-rose-400" />
            ) : (
              <Lock className="h-3 w-3 text-emerald-400" />
            )}
            <span>EXIT {active.exitCode}</span>
          </div>
        </div>

        {/* Mode Switcher Bar */}
        <div className="code-header flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-mono text-xs text-zinc-400">Live CLI Preview</span>
          </div>
          <div className="flex items-center gap-2">
            <div
              role="tablist"
              aria-label="CLI command preview"
              className="flex items-center gap-1 rounded-lg bg-zinc-900/90 p-1"
            >
              {(['doctor', 'validate', 'refuse', 'version'] as Mode[]).map((m) => {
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
                          : 'border-amber-500/45 bg-amber-500/20 font-semibold text-amber-300'
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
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
        <div className="min-h-[192px] bg-[#0A0B0E] p-4 font-mono text-xs leading-relaxed">
          <div className="mb-3 flex items-center gap-2 text-zinc-200">
            <span className="select-none text-amber-400">$</span>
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
                    ? 'text-emerald-300'
                    : line.tone === 'accent'
                      ? 'text-blue-300'
                      : line.tone === 'warn'
                        ? 'text-amber-300'
                        : line.tone === 'err'
                          ? 'text-rose-300'
                          : 'text-zinc-400';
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
        <div className="grid grid-cols-3 divide-x divide-zinc-800/90 border-t border-zinc-800/90 bg-[#101218] text-center">
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-[11px] text-zinc-400">
              <Cpu className="h-3 w-3 text-amber-400" />
              <span>Syscall Lock</span>
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-zinc-100">openat2</div>
          </div>
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-[11px] text-zinc-400">
              <FileCheck2 className="h-3 w-3 text-blue-400" />
              <span>Fuzz Tested</span>
            </div>
            <div className="tabular-nums mt-0.5 font-mono text-xs font-semibold text-zinc-100">
              26.8M+ runs
            </div>
          </div>
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-[11px] text-zinc-400">
              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
              <span>Vuln Check</span>
            </div>
            <div className="tabular-nums mt-0.5 font-mono text-xs font-semibold text-zinc-100">
              0 CVEs
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
