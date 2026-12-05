import type { ReactNode } from 'react';

interface SectionHeaderProps {
  eyebrow: string;
  eyebrowTone?: 'emerald' | 'cyan' | 'amber';
  title: ReactNode;
  description?: ReactNode;
  rightSlot?: ReactNode;
}

const TONE_MAP = {
  emerald: 'text-accent-emerald',
  cyan: 'text-accent-cyan',
  amber: 'text-accent-amber',
};

/** Editorial section header with crisp monospace eyebrow and balanced typography. */
export function SectionHeader({
  eyebrow,
  eyebrowTone = 'emerald',
  title,
  description,
  rightSlot,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div className="max-w-2xl">
        <div
          className={`font-mono text-xs font-semibold uppercase tracking-widest ${TONE_MAP[eyebrowTone]}`}
        >
          {eyebrow}
        </div>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
          {title}
        </h2>
        {description && (
          <p className="mt-2.5 text-sm leading-relaxed text-secondary sm:text-base">{description}</p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
