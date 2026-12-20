import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageHeaderProps {
  breadcrumb: string;
  eyebrow?: string;
  eyebrowTone?: 'emerald' | 'cyan' | 'amber';
  title: ReactNode;
  description: ReactNode;
  aside?: ReactNode;
}

/** Shared editorial header for dedicated multi-page routes. */
export function PageHeader({
  breadcrumb,
  eyebrow,
  eyebrowTone = 'emerald',
  title,
  description,
  aside,
}: PageHeaderProps) {
  const eyebrowColor = {
    emerald: 'text-accent-emerald',
    cyan: 'text-accent-cyan',
    amber: 'text-accent-amber',
  }[eyebrowTone];

  return (
    <section
      className="bg-security-grid relative border-b py-12 sm:py-14"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-muted">
          <Link to="/" className="transition-colors hover:text-primary">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
          <span aria-current="page" className="text-secondary">{breadcrumb}</span>
        </nav>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            {eyebrow && (
              <p className={`mb-2 text-xs font-semibold tracking-wide ${eyebrowColor}`}>
                {eyebrow}
              </p>
            )}
            <h1 className="font-display text-3xl font-semibold tracking-tight text-primary sm:text-5xl">
              {title}
            </h1>
            <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-secondary sm:text-lg">
              {description}
            </p>
          </div>
          {aside && <div className="shrink-0">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
