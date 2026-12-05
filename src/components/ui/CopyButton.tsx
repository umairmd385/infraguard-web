import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyButtonProps {
  text: string;
  label?: string;
  variant?: 'code' | 'surface';
  className?: string;
}

/** Accessible clipboard copy button with transient visual confirmation. */
export function CopyButton({
  text,
  label = 'Copy',
  variant = 'code',
  className = '',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  const baseClass =
    variant === 'code'
      ? 'border-[#26364B] bg-[#111C2D] text-[#9FB0C7] hover:border-[#43D9B5]/60 hover:text-[#43D9B5]'
      : 'surface-alt text-secondary hover:border-teal-400/50 hover:text-primary';

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? 'Copied to clipboard' : `${label} to clipboard`}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors ${baseClass} ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#43D9B5]" />
          <span className="text-[#43D9B5]">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
