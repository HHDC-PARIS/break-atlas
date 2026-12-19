interface BreakAtlasLogoProps {
  size?: number;
}

/**
 * Custom Break Atlas emblem: cypher ring + dynamic breaking freeze silhouette
 * replacing the generic compass icon.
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
        <linearGradient id="ba-brand-grad" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F97316" />
          <stop offset="52%" stopColor="#E84D24" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#ba-brand-grad)" />
      {/* Cypher circle & floor arc */}
      <circle
        cx="32"
        cy="32"
        r="22.5"
        stroke="#FFFFFF"
        strokeOpacity="0.28"
        strokeWidth="2"
        strokeDasharray="4.5 4"
      />
      <path
        d="M15 44C21.5 49 42.5 49 49 44"
        stroke="#FFFFFF"
        strokeOpacity="0.72"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Dynamic breaking freeze silhouette */}
      <circle cx="30.5" cy="40.5" r="3.5" fill="#FFFFFF" />
      <path
        d="M29 36.5L32.8 29L43.5 18.8"
        stroke="#FFFFFF"
        strokeWidth="3.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32.8 29L20.8 22.5L17 31.2"
        stroke="#FFFFFF"
        strokeWidth="3.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M29 36.5L23.5 47.8"
        stroke="#FFFFFF"
        strokeWidth="3.7"
        strokeLinecap="round"
      />
      <path
        d="M32.5 34.5L44 36.6"
        stroke="#FFFFFF"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      {/* Location spark */}
      <circle cx="46.2" cy="16.8" r="2.8" fill="#FDE047" />
    </svg>
  );
}
