interface BreakAtlasLogoProps {
  size?: number;
}

/**
 * Clean geometric Break Atlas monogram emblem (bold "BA" wordmark inside a
 * subtle vinyl/cypher ring — modern, sharp, no clip-art figures).
 */
export function BreakAtlasLogo({ size = 34 }: BreakAtlasLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="brand-logo-svg"
    >
      <defs>
        <linearGradient id="ba-emblem-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1C1917" />
          <stop offset="100%" stopColor="#0C0A09" />
        </linearGradient>
        <linearGradient id="ba-emblem-accent" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="55%" stopColor="#E84D24" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="url(#ba-emblem-bg)" stroke="url(#ba-emblem-accent)" strokeWidth="2.5" />
      {/* Subtle vinyl / cypher groove arc */}
      <circle cx="32" cy="32" r="22" stroke="#FFFFFF" strokeOpacity="0.1" strokeWidth="1.5" />
      <path d="M14 48L50 16" stroke="url(#ba-emblem-accent)" strokeOpacity="0.22" strokeWidth="2" />
      {/* Bold geometric B + A monogram */}
      <text
        x="32"
        y="40.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Space Grotesk, Inter, system-ui, sans-serif"
        fontWeight="800"
        fontSize="26"
        letterSpacing="-1.5"
      >
        BA
      </text>
      {/* Accent bar underline */}
      <rect x="17" y="46.5" width="30" height="3.2" rx="1.6" fill="url(#ba-emblem-accent)" />
    </svg>
  );
}
