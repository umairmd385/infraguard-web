import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, CheckCircle2, Lock, Cpu, FileCheck2 } from 'lucide-react';

type Mode = 'doctor' | 'validate' | 'version';

const TERMINAL_MODES: Record<
  Mode,
  {
    cmd: string;
    exitCode: number;
    badge: string;
    lines: { text: string; tone: 'ok' | 'muted' | 'accent' | 'warn' }[];
  }
> = {
  doctor: {
    cmd: './bin/infraguard doctor',
    exitCode: 0,
    badge: 'KERNEL PROBE',
    lines: [
      { text: 'ok   platform: linux/amd64', tone: 'ok' },
      { text: 'ok   openat2 without symlinks: available', tone: 'ok' },
      { text: 'ok   rename without replace: available', tone: 'ok' },
      { text: 'ok   file ownership and mode: available', tone: 'ok' },
      { text: 'external dependencies: none declared, none executed', tone: 'muted' },
      { text: 'scope: probes ran in a temporary directory only', tone: 'muted' },
      { text: 'not qualified: the report output filesystem (M1-E), scanner sandbox (M3-S)', tone: 'warn' },
    ],
  },
  validate: {
    cmd: './bin/infraguard validate --config "$HOME/infraguard-config/example.yaml"',
    exitCode: 0,
    badge: 'STRICT SCHEMA',
    lines: [
      {
        text: 'configuration valid: activity=baseline network=public domains=1 cidrs=0 modules=dns,email,tls,http',
        tone: 'ok',
      },
      { text: 'Checked: syntax, schema, limits and the form of names and addresses.', tone: 'accent' },
      { text: 'Not checked: grants, system resolver, DNS, reachability, destination policy.', tone: 'muted' },
      { text: 'No assessment was performed; this build cannot perform one.', tone: 'warn' },
    ],
  },
  version: {
    cmd: './bin/infraguard version',
    exitCode: 0,
    badge: 'BUILD INFO',
    lines: [
      {
        text: 'infraguard dev revision=8c355c4a017f9eaed5a88dd887df4efee11725f6 go1.27.4 linux/amd64',
        tone: 'accent',
      },
      { text: 'binary imports: no net, no crypto/tls, no os/exec', tone: 'ok' },
      { text: 'sha256: c66b3701d208560bfa29b304764872fae7b860253997c6a8a735d00739c4620b', tone: 'muted' },
    ],
  },
};

export function HeroGraphic() {
  const [mode, setMode] = useState<Mode>('doctor');
  const active = TERMINAL_MODES[mode];

  return (
    <div className="relative mx-auto w-full max-w-xl">
      {/* Ambient aura */}
      <div className="pointer-events-none absolute -inset-6 rounded-3xl bg-gradient-to-tr from-emerald-500/20 via-cyan-500/10 to-transparent blur-3xl" />

      <div className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-[#080D18]/95 shadow-[0_25px_80px_rgba(0,0,0,0.7)] backdrop-blur-xl">
        {/* Animated SVG Capability Mesh Header */}
        <div className="relative h-56 overflow-hidden border-b border-slate-800/80 bg-[#050811] px-6 py-4">
          <svg
            viewBox="0 0 560 210"
            className="h-full w-full"
            aria-label="InfraGuard fail-closed verification mesh diagram"
          >
            <defs>
              <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.38" />
                <stop offset="60%" stopColor="#06B6D4" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#050811" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="beamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.15" />
                <stop offset="50%" stopColor="#34D399" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.15" />
              </linearGradient>
            </defs>

            {/* Subtle grid rings */}
            <circle cx="280" cy="105" r="145" fill="url(#coreGlow)" />
            <motion.circle
              cx="280"
              cy="105"
              r="86"
              fill="none"
              stroke="#10B981"
              strokeOpacity="0.18"
              strokeWidth="1"
              strokeDasharray="6 6"
              animate={{ rotate: 360 }}
              transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '280px 105px' }}
            />
            <motion.circle
              cx="280"
              cy="105"
              r="62"
              fill="none"
              stroke="#06B6D4"
              strokeOpacity="0.22"
              strokeWidth="1.2"
              strokeDasharray="3 5"
              animate={{ rotate: -360 }}
              transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '280px 105px' }}
            />

            {/* Connecting security boundary paths */}
            <path d="M 75 60 L 210 105" stroke="url(#beamGrad)" strokeWidth="1.5" fill="none" />
            <path d="M 75 150 L 210 105" stroke="url(#beamGrad)" strokeWidth="1.5" fill="none" />
            <path d="M 350 105 L 485 60" stroke="url(#beamGrad)" strokeWidth="1.5" fill="none" />
            <path d="M 350 105 L 485 150" stroke="url(#beamGrad)" strokeWidth="1.5" fill="none" />

            {/* Animated verification packets */}
            <motion.circle
              r="3.2"
              fill="#34D399"
              animate={{ cx: [75, 210], cy: [60, 105], opacity: [0, 1, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.circle
              r="3.2"
              fill="#22D3EE"
              animate={{ cx: [75, 210], cy: [150, 105], opacity: [0, 1, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, delay: 1.1, ease: 'easeInOut' }}
            />
            <motion.circle
              r="3.2"
              fill="#34D399"
              animate={{ cx: [350, 485], cy: [105, 60], opacity: [0, 1, 0] }}
              transition={{ duration: 2.0, repeat: Infinity, delay: 0.6, ease: 'easeInOut' }}
            />
            <motion.circle
              r="3.2"
              fill="#22D3EE"
              animate={{ cx: [350, 485], cy: [105, 150], opacity: [0, 1, 0] }}
              transition={{ duration: 2.0, repeat: Infinity, delay: 1.5, ease: 'easeInOut' }}
            />

            {/* Left Input Nodes */}
            <g transform="translate(22, 38)">
              <rect width="106" height="40" rx="8" fill="#0B1324" stroke="#1E293B" />
              <text x="53" y="18" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">
                B1 · CONFIG
              </text>
              <text x="53" y="31" textAnchor="middle" fill="#34D399" fontSize="10" fontFamily="JetBrains Mono">
                openat2 walk
              </text>
            </g>

            <g transform="translate(22, 130)">
              <rect width="106" height="40" rx="8" fill="#0B1324" stroke="#1E293B" />
              <text x="53" y="18" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">
                B7 · HOST ENV
              </text>
              <text x="53" y="31" textAnchor="middle" fill="#22D3EE" fontSize="10" fontFamily="JetBrains Mono">
                kernel 5.6+
              </text>
            </g>

            {/* Center Shield Core */}
            <g transform="translate(226, 56)">
              <rect
                width="108"
                height="98"
                rx="16"
                fill="#0C1726"
                stroke="#10B981"
                strokeOpacity="0.6"
                strokeWidth="1.5"
              />
              <path
                d="M54 18 L78 27 V45 C78 60 68 72 54 76 C40 72 30 60 30 45 V27 L54 18 Z"
                fill="#10B981"
                fillOpacity="0.14"
                stroke="#34D399"
                strokeWidth="2"
              />
              <path
                d="M45 46 L51 52 L64 39"
                fill="none"
                stroke="#34D399"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text x="54" y="90" textAnchor="middle" fill="#E2E8F0" fontSize="9.5" fontFamily="JetBrains Mono">
                FAIL-CLOSED
              </text>
            </g>

            {/* Right Output Nodes */}
            <g transform="translate(432, 38)">
              <rect width="106" height="40" rx="8" fill="#0B1324" stroke="#1E293B" />
              <text x="53" y="18" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">
                S11 · SINK
              </text>
              <text x="53" y="31" textAnchor="middle" fill="#34D399" fontSize="10" fontFamily="JetBrains Mono">
                redact + cap
              </text>
            </g>

            <g transform="translate(432, 130)">
              <rect width="106" height="40" rx="8" fill="#0B1324" stroke="#1E293B" />
              <text x="53" y="18" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">
                S09 · BINARY
              </text>
              <text x="53" y="31" textAnchor="middle" fill="#FBBF24" fontSize="10" fontFamily="JetBrains Mono">
                0 net / 0 exec
              </text>
            </g>
          </svg>

          {/* Floating live badge */}
          <div className="absolute left-4 top-3 flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>{active.badge}</span>
          </div>
          <div className="absolute right-4 top-3 flex items-center gap-1.5 rounded-full border border-slate-700/70 bg-slate-900/90 px-2.5 py-1 font-mono text-[10px] text-slate-300">
            <Lock className="h-3 w-3 text-cyan-400" />
            <span>EXIT {active.exitCode}</span>
          </div>
        </div>

        {/* Mode Switcher Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0A101D] px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <Terminal className="h-3.5 w-3.5 text-emerald-400" />
            <span className="font-mono text-xs text-slate-400">Live CLI Preview</span>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-slate-900/90 p-1">
            {(['doctor', 'validate', 'version'] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs transition-all ${
                  mode === m
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Terminal Body */}
        <div className="min-h-[210px] bg-[#060A13] p-4 font-mono text-xs leading-relaxed">
          <div className="mb-3 flex items-center gap-2 text-slate-200">
            <span className="text-emerald-400">$</span>
            <span className="break-all">{active.cmd}</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-1.5"
            >
              {active.lines.map((line, idx) => {
                const color =
                  line.tone === 'ok'
                    ? 'text-emerald-300'
                    : line.tone === 'accent'
                      ? 'text-cyan-300'
                      : line.tone === 'warn'
                        ? 'text-amber-300/90'
                        : 'text-slate-400';
                return (
                  <motion.div
                    key={line.text}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04 }}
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
        <div className="grid grid-cols-3 divide-x divide-slate-800/80 border-t border-slate-800/80 bg-[#080E1A] text-center">
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
              <Cpu className="h-3 w-3 text-emerald-400" />
              <span>Syscall Lock</span>
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-slate-200">openat2</div>
          </div>
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
              <FileCheck2 className="h-3 w-3 text-cyan-400" />
              <span>Fuzz Tested</span>
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-slate-200">26.8M+ runs</div>
          </div>
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
              <span>Vuln Check</span>
            </div>
            <div className="mt-0.5 font-mono text-xs font-semibold text-slate-200">0 CVEs</div>
          </div>
        </div>
      </div>
    </div>
  );
}
