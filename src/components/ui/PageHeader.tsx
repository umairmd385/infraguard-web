import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageHeaderProps {
  breadcrumb: string;
  eyebrow: string;
  eyebrowTone?: 'emerald' | 'cyan' | 'amber';
  title: ReactNode;
  description: ReactNode;
  aside?: ReactNode;
}

const TONE_MAP = {
  emerald: 'text-accent-emerald',
  cyan: 'text-accent-cyan',
  amber: 'text-accent-amber',
};

/** Shared editorial header for dedicated multi-page routes. */
export function PageHeader({
  breadcrumb,
  eyebrow,
  eyebrowTone = 'amber',
  title,
  description,
  aside,
}: PageHeaderProps) {
  return (
    <section
      className="bg-security-grid relative border-b py-12 sm:py-14"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="bg-radial-glow pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 font-mono text-xs text-muted">
          <Link to="/" className="transition-colors hover:text-primary">
            Overview
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          <span className="text-secondary">{breadcrumb}</span>
        </nav>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div
              className={`font-mono text-xs font-semibold uppercase tracking-widest ${TONE_MAP[eyebrowTone]}`}
            >
              {eyebrow}
            </div>
            <h1 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-primary sm:text-5xl">
              {title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-secondary sm:text-lg">
              {description}
            </p>
          </div>
          {aside && <div className="shrink-0">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
