import type { ReactNode } from 'react';

interface SectionHeaderProps {
  eyebrow?: string;
  eyebrowTone?: 'emerald' | 'cyan' | 'amber';
  title: ReactNode;
  description?: ReactNode;
  rightSlot?: ReactNode;
}

/** Editorial section header with balanced display heading and optional action slot. */
export function SectionHeader({
  eyebrow,
  eyebrowTone = 'emerald',
  title,
  description,
  rightSlot,
}: SectionHeaderProps) {
  const eyebrowColor = {
    emerald: 'text-accent-emerald',
    cyan: 'text-accent-cyan',
    amber: 'text-accent-amber',
  }[eyebrowTone];

  return (
    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className={`mb-2 text-xs font-semibold tracking-wide ${eyebrowColor}`}>
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-2xl font-bold tracking-tight text-primary sm:text-4xl">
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
