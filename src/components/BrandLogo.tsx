import { useId } from 'react';

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'h-9 w-9' }: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const strokeId = `ig-stroke-${uid}`;
  const fillId = `ig-fill-${uid}`;
  const accentId = `ig-accent-${uid}`;

  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={strokeId} x1="16" y1="12" x2="112" y2="116" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
        <linearGradient id={fillId} x1="20" y1="16" x2="108" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F1F2E" />
          <stop offset="100%" stopColor="#070D17" />
        </linearGradient>
        <linearGradient id={accentId} x1="38" y1="40" x2="90" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>

      <path
        d="M64 10L106 27V62C106 88.5 88 109.2 64 118C40 109.2 22 88.5 22 62V27L64 10Z"
        fill={`url(#${fillId})`}
        stroke={`url(#${strokeId})`}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d="M64 21L96 34V61.5C96 82.2 82.1 98.6 64 106.2C45.9 98.6 32 82.2 32 61.5V34L64 21Z"
        stroke="#10B981"
        strokeOpacity="0.28"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M44 43H55V83H44"
        stroke="#94A3B8"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M84 43H73V83H84"
        stroke="#94A3B8"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M49 63H79"
        stroke={`url(#${accentId})`}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle
        cx="64"
        cy="63"
        r="8.5"
        fill="#060B14"
        stroke={`url(#${accentId})`}
        strokeWidth="4.2"
      />
      <circle cx="64" cy="63" r="3" fill="#34D399" />
      <circle cx="64" cy="34" r="3" fill="#22D3EE" />
    </svg>
  );
}
