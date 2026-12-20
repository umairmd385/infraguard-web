import { useState } from 'react';
import { EXIT_CODES } from '../../data/infraguard';

type ExitFilter = 'all' | 'preflight' | 'post';

export function ExitCodeMatrix() {
  const [filter, setFilter] = useState<ExitFilter>('all');

  const filteredCodes = EXIT_CODES.filter((ec) => {
    if (filter === 'preflight') return [0, 1, 2, 3, 6].includes(ec.code);
    if (filter === 'post') return [4, 5, 7].includes(ec.code);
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
            { id: 'preflight' as const, label: 'Pre-flight (5)' },
            { id: 'post' as const, label: 'Audit & Policy (3)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-2.5 py-1 text-xs transition-colors ${
                filter === tab.id
                  ? 'bg-accent font-semibold text-accent-ink'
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
            <tr className="border-b border-rule text-muted">
              <th className="py-2 pr-3 font-medium">Code</th>
              <th className="py-2 pr-3 font-medium">Status</th>
              <th className="py-2 pr-3 font-medium">Build</th>
              <th className="py-2 font-medium">Meaning</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {filteredCodes.map((ec) => (
              <tr key={ec.code} className="align-top">
                <td className="tabular-nums py-2.5 pr-3 font-mono font-bold text-primary">
                  {ec.code}
                </td>
                <td className="py-2.5 pr-3 font-medium text-primary">{ec.name}</td>
                <td className="py-2.5 pr-3">
                  <span
                    className={`inline-block rounded px-1.5 py-0.5 text-xs font-medium ${
                      ec.activeInM1A
                        ? 'bg-accent/15 text-accent-emerald'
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
