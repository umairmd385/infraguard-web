import type { ReactNode } from 'react';
import { CopyButton } from './CopyButton';

interface YamlCodeBlockProps {
  yaml: string;
  keyPrefix?: string;
}

/** Syntax-highlighted YAML viewer with line numbers and comment preservation. */
export function YamlCodeBlock({ yaml, keyPrefix = 'yaml' }: YamlCodeBlockProps) {
  const lines = yaml.trimEnd().split('\n');

  return (
    <div tabIndex={0} className="overflow-x-auto p-5 font-mono text-xs leading-6">
      {lines.map((line, idx) => {
        const commentIdx = line.indexOf('#');
        const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
        const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';
        const trimmed = codePart.trimStart();
        const isListItem = trimmed.startsWith('-');
        const colonIdx = !isListItem ? codePart.indexOf(':') : -1;

        return (
          <div key={`${keyPrefix}-${idx}`} className="flex gap-4">
            <span className="tabular-nums w-5 shrink-0 select-none text-right text-xs text-code-lineno">
              {idx + 1}
            </span>
            <span className="whitespace-pre">
              {colonIdx > 0 ? (
                <>
                  <span className="text-terminal-cloud">{codePart.slice(0, colonIdx)}</span>
                  <span className="text-terminal-muted">:</span>
                  <span className="text-terminal-ink">{codePart.slice(colonIdx + 1)}</span>
                </>
              ) : (
                <span className="text-terminal-accent">{codePart}</span>
              )}
              {commentPart && <span className="italic text-terminal-muted">{commentPart}</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}

interface CodeWindowProps {
  title: ReactNode;
  badge?: ReactNode;
  copyText?: string;
  copyLabel?: string;
  showTrafficLights?: boolean;
  headerRight?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Consistent dark terminal container across light and dark page themes. */
export function CodeWindow({
  title,
  badge,
  copyText,
  copyLabel = 'Copy',
  headerRight,
  footer,
  children,
  className = '',
}: CodeWindowProps) {
  return (
    <div
      className={`code-surface flex min-w-0 flex-col justify-between overflow-hidden rounded-card shadow-card ${className}`}
    >
      <div>
        <div className="code-header flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <div className="truncate font-mono text-xs text-terminal-ink">{title}</div>
          </div>

          <div className="flex items-center gap-2">
            {badge}
            {headerRight}
            {copyText !== undefined && <CopyButton text={copyText} label={copyLabel} />}
          </div>
        </div>

        <div>{children}</div>
      </div>

      {footer && <div className="code-footer px-5 py-4">{footer}</div>}
    </div>
  );
}
