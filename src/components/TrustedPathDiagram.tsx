import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FolderLock,
  AlertTriangle,
  CheckCircle2,
  FileWarning,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';

type PathScenario = 'trusted' | 'symlink' | 'writable' | 'traversal' | 'hardlink';

interface Hop {
  name: string;
  mode: string;
  owner: string;
  status: 'pass' | 'fail' | 'skipped';
  note: string;
}

const SCENARIOS: Record<
  PathScenario,
  {
    label: string;
    errName: string;
    exitCode: number;
    summary: string;
    hops: Hop[];
  }
> = {
  trusted: {
    label: 'Valid Trusted Chain',
    errName: 'Exit 0 · Read OK',
    exitCode: 0,
    summary:
      'Every directory descriptor is held open from /, owned by user or root, and non-writable by others.',
    hops: [
      {
        name: '/',
        mode: '0755',
        owner: 'root',
        status: 'pass',
        note: 'openat2 RESOLVE_NO_SYMLINKS',
      },
      { name: 'home/', mode: '0755', owner: 'root', status: 'pass', note: 'fd held · uid=0 · go-w' },
      { name: 'ops/', mode: '0700', owner: 'euid', status: 'pass', note: 'fd held · private dir' },
      {
        name: 'infraguard-config/',
        mode: '0700',
        owner: 'euid',
        status: 'pass',
        note: 'final parent · sticky disallowed',
      },
      {
        name: 'example.yaml',
        mode: '0600',
        owner: 'euid',
        status: 'pass',
        note: 'S_IFREG · Nlink=1 · <=256 KiB',
      },
    ],
  },
  symlink: {
    label: 'Symlink Component',
    errName: 'ErrSymlink (Exit 2)',
    exitCode: 2,
    summary: 'Kernel returns ELOOP via RESOLVE_NO_SYMLINKS on any symlink anywhere in the path.',
    hops: [
      { name: '/', mode: '0755', owner: 'root', status: 'pass', note: 'fd held' },
      { name: 'home/', mode: '0755', owner: 'root', status: 'pass', note: 'fd held' },
      {
        name: 'ops -> /mnt/shared',
        mode: 'lrwx',
        owner: 'euid',
        status: 'fail',
        note: 'ELOOP: RESOLVE_NO_SYMLINKS blocked',
      },
      { name: 'infraguard-config/', mode: '—', owner: '—', status: 'skipped', note: 'never traversed' },
      { name: 'example.yaml', mode: '—', owner: '—', status: 'skipped', note: 'never opened' },
    ],
  },
  writable: {
    label: '0775 Group Writable',
    errName: 'ErrUntrustedDir (Exit 2)',
    exitCode: 2,
    summary:
      'Default umask 002 (0775) or shared volumes allow group/other writes and are refused by ADR-0012.',
    hops: [
      { name: '/', mode: '0755', owner: 'root', status: 'pass', note: 'fd held' },
      { name: 'srv/', mode: '0755', owner: 'root', status: 'pass', note: 'fd held' },
      {
        name: 'repo-checkout/',
        mode: '0775',
        owner: 'euid',
        status: 'fail',
        note: 'mode & 0o022 != 0 (level 2 below /)',
      },
      { name: 'configs/', mode: '—', owner: '—', status: 'skipped', note: 'never traversed' },
      { name: 'example.yaml', mode: '—', owner: '—', status: 'skipped', note: 'fix: copy to 0700 dir' },
    ],
  },
  traversal: {
    label: '".." Traversal',
    errName: 'ErrTraversal (Exit 2)',
    exitCode: 2,
    summary:
      'components() rejects ".." before any syscall—never calling filepath.Clean or filepath.Abs.',
    hops: [
      { name: 'configs/', mode: '—', owner: '—', status: 'skipped', note: 'pre-walk lexical check' },
      { name: '..', mode: 'N/A', owner: 'N/A', status: 'fail', note: 'path must not contain ".."' },
      { name: 'etc/', mode: '—', owner: '—', status: 'skipped', note: 'zero syscalls issued' },
      { name: 'example.yaml', mode: '—', owner: '—', status: 'skipped', note: 'refused pre-open' },
    ],
  },
  hardlink: {
    label: 'Hard Link (Nlink > 1)',
    errName: 'ErrHardLink (Exit 2)',
    exitCode: 2,
    summary:
      'After O_NOFOLLOW open, fstat checks Nlink == 1 so an untrusted directory cannot alias the file.',
    hops: [
      { name: '/', mode: '0755', owner: 'root', status: 'pass', note: 'fd held' },
      { name: 'home/', mode: '0755', owner: 'root', status: 'pass', note: 'fd held' },
      { name: 'ops/', mode: '0700', owner: 'euid', status: 'pass', note: 'fd held' },
      {
        name: 'example.yaml',
        mode: '0600',
        owner: 'euid',
        status: 'fail',
        note: 'st.Nlink = 2 (expected 1)',
      },
    ],
  },
};

export function TrustedPathDiagram() {
  const [scenario, setScenario] = useState<PathScenario>('trusted');
  const active = SCENARIOS[scenario];
  const gridColsClass = active.hops.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-5';

  return (
    <div className="surface-card rounded-2xl p-6 sm:p-8">
      <div
        className="flex flex-col justify-between gap-4 border-b pb-6 lg:flex-row lg:items-center"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-accent-amber">
            <FolderLock className="h-3.5 w-3.5" />
            <span>ADR-0012 · Kernel-Locked Path Walk</span>
          </div>
          <h3 className="mt-2 font-display text-2xl font-bold text-primary">
            TOCTOU-Resistant <code className="text-accent-amber">openat2</code> Directory Chain
          </h3>
          <p className="mt-1.5 max-w-2xl text-sm text-secondary">
            Unlike tools that call <code className="text-primary">os.ReadFile</code>, InfraGuard
            walks component-by-component from <code className="text-primary">/</code> holding every
            directory file descriptor open with{' '}
            <code className="text-accent-emerald">RESOLVE_NO_SYMLINKS</code>.
          </p>
        </div>

        {/* Scenario Pills */}
        <div role="tablist" aria-label="Directory walk test scenarios" className="flex flex-wrap gap-2">
          {(Object.keys(SCENARIOS) as PathScenario[]).map((key) => {
            const selected = scenario === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setScenario(key)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-all ${
                  selected
                    ? key === 'trusted'
                      ? 'border-emerald-500 bg-emerald-500/15 font-semibold text-accent-emerald'
                      : 'border-rose-500 bg-rose-500/15 font-semibold text-accent-rose'
                    : 'surface-alt text-secondary hover:text-primary'
                }`}
              >
                {SCENARIOS[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Chain */}
      <div className={`mt-6 grid gap-3 sm:grid-cols-2 ${gridColsClass}`}>
        {active.hops.map((hop, idx) => {
          const isPass = hop.status === 'pass';
          const isFail = hop.status === 'fail';
          const hasNext = idx < active.hops.length - 1;

          return (
            <motion.div
              key={`${scenario}-${hop.name}-${idx}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.22 }}
              className={`relative flex flex-col justify-between rounded-xl border p-4 ${
                isPass
                  ? 'border-emerald-500/35 bg-emerald-500/[0.06]'
                  : isFail
                    ? 'border-rose-500/55 bg-rose-500/[0.08] shadow-[0_0_24px_rgba(244,63,94,0.14)]'
                    : 'surface-alt opacity-60'
              }`}
            >
              {hasNext && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2.5 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full border bg-[var(--bg-surface)] text-muted lg:flex"
                  style={{ borderColor: 'var(--border-strong)' }}
                >
                  <ArrowRight className="h-3 w-3" />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="tabular-nums font-mono text-[10px] uppercase tracking-wider text-muted">
                    Hop {idx}
                  </span>
                  {isPass ? (
                    <CheckCircle2 className="h-4 w-4 text-accent-emerald" />
                  ) : isFail ? (
                    <ShieldAlert className="h-4 w-4 text-accent-rose" />
                  ) : (
                    <FileWarning className="h-4 w-4 text-muted" />
                  )}
                </div>
                <div
                  className="mt-2 truncate font-mono text-sm font-semibold text-primary"
                  title={hop.name}
                >
                  {hop.name}
                </div>
                <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-secondary">
                  <span>mode:{hop.mode}</span>
                  <span>·</span>
                  <span>uid:{hop.owner}</span>
                </div>
              </div>
              <div
                className={`mt-3 rounded-md px-2 py-1 font-mono text-[11px] leading-snug ${
                  isPass
                    ? 'bg-emerald-500/15 text-accent-emerald'
                    : isFail
                      ? 'bg-rose-500/15 text-accent-rose'
                      : 'surface-alt text-muted'
                }`}
              >
                {hop.note}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Verdict Footer */}
      <div
        className={`mt-5 flex flex-col justify-between gap-3 rounded-xl border px-4 py-3 sm:flex-row sm:items-center ${
          active.exitCode === 0
            ? 'border-emerald-500/30 bg-emerald-500/10 text-accent-emerald'
            : 'border-rose-500/30 bg-rose-500/10 text-accent-rose'
        }`}
      >
        <div className="flex items-center gap-2.5 text-sm">
          {active.exitCode === 0 ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <span className="text-primary">{active.summary}</span>
        </div>
        <span className="shrink-0 rounded-md bg-zinc-950 px-2.5 py-1 font-mono text-xs font-semibold text-zinc-100">
          {active.errName}
        </span>
      </div>
    </div>
  );
}
