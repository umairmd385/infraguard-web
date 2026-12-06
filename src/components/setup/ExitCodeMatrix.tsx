import { useState } from 'react';
import { EXIT_CODES } from '../../data/infraguard';

type ExitFilter = 'all' | 'm1a' | 'planned';

export function ExitCodeMatrix() {
  const [filter, setFilter] = useState<ExitFilter>('all');

  const filteredCodes = EXIT_CODES.filter((ec) => {
    if (filter === 'm1a') return ec.activeInM1A;
    if (filter === 'planned') return !ec.activeInM1A;
    return true;
  });

  return (
    <div className="surface-card min-w-0 rounded-2xl p-6 lg:col-span-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-primary">
            Deterministic Exit Code Matrix
          </h2>
          <p className="mt-1 text-xs text-secondary">
            Precedence before execution: CLI usage (2) &rarr; startup env/platform (6) &rarr;
            config/path (2) &rarr; authz (3) &rarr; host probes (6).
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter exit codes"
          className="surface-alt flex items-center gap-1 rounded-lg p-1"
        >
          {[
            { id: 'all' as const, label: 'All (8)' },
            { id: 'm1a' as const, label: 'Active (5)' },
            { id: 'planned' as const, label: 'M1-D+ (3)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                filter === tab.id
                  ? 'bg-[#43D9B5] font-semibold text-[#06131C]'
                  : 'text-secondary hover:text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div tabIndex={0} className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr
              className="border-b font-mono text-muted"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <th className="py-2 pr-3">Code</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2 pr-3">Build</th>
              <th className="py-2">Meaning</th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {filteredCodes.map((ec) => (
              <tr key={ec.code} className="align-top">
                <td className="tabular-nums py-2.5 pr-3 font-mono font-bold text-primary">
                  {ec.code}
                </td>
                <td className="py-2.5 pr-3 font-medium text-primary">{ec.name}</td>
                <td className="py-2.5 pr-3">
                  <span
                    className={`inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                      ec.activeInM1A
                        ? 'bg-[#43D9B5]/15 text-accent-emerald'
                        : 'surface-alt text-muted'
                    }`}
                  >
                    {ec.activeInM1A ? 'Active' : 'M1-D+'}
                  </span>
                </td>
                <td className="py-2.5 text-secondary">{ec.meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
