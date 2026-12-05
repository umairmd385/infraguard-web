import { useId } from 'react';

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'h-9 w-9' }: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const strokeId = `ig-stroke-${uid}`;
  const fillId = `ig-fill-${uid}`;
  const glowId = `ig-glow-${uid}`;
  const cubeId = `ig-cube-${uid}`;

  return (
    <svg viewBox="0 0 128 128" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={strokeId} x1="22" y1="10" x2="106" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={fillId} x1="64" y1="10" x2="64" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#18181B" />
          <stop offset="100%" stopColor="#09090B" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={cubeId} x1="40" y1="37" x2="88" y2="87" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      {/* Outer Shield */}
      <path
        d="M64 10L105 26.5V58C105 86 87.5 107.5 64 118C40.5 107.5 23 86 23 58V26.5L64 10Z"
        fill={`url(#${fillId})`}
        stroke={`url(#${strokeId})`}
        strokeWidth="4.75"
        strokeLinejoin="round"
      />
      <path
        d="M64 10L105 26.5V58C105 86 87.5 107.5 64 118C40.5 107.5 23 86 23 58V26.5L64 10Z"
        fill={`url(#${glowId})`}
      />

      {/* Subtle Inner Shield Rim */}
      <path
        d="M64 18L97 31.5V58C97 81.5 82.5 99.5 64 108.5C45.5 99.5 31 81.5 31 58V31.5L64 18Z"
        stroke="#F59E0B"
        strokeOpacity="0.22"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />

      {/* Isometric Cube Facet Shading */}
      <path d="M64 37L85.65 49.5L64 62L42.35 49.5Z" fill="#FBBF24" fillOpacity="0.16" />
      <path d="M42.35 49.5L64 62V87L42.35 74.5Z" fill="#F59E0B" fillOpacity="0.08" />
      <path d="M64 62L85.65 49.5V74.5L64 87Z" fill="#D97706" fillOpacity="0.05" />

      {/* Isometric Cube Wireframe */}
      <path
        d="M64 37L85.65 49.5V74.5L64 87L42.35 74.5V49.5Z"
        stroke={`url(#${cubeId})`}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M64 62L42.35 49.5M64 62L85.65 49.5M64 62V87"
        stroke={`url(#${cubeId})`}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Perimeter Vertex Nodes */}
      <circle cx="64" cy="37" r="2.6" fill="#FEF3C7" />
      <circle cx="42.35" cy="74.5" r="2.6" fill="#FEF3C7" />
      <circle cx="85.65" cy="74.5" r="2.6" fill="#FEF3C7" />

      {/* Center Core Node */}
      <circle cx="64" cy="62" r="5" fill="#111216" stroke="#FDE68A" strokeWidth="1.6" />
      <circle cx="64" cy="62" r="2.3" fill="#FFFBEB" />
    </svg>
  );
}
