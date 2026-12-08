import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  monogram?: string;
}

/**
 * Displays a real venue/event/crew photo with a clean typographic fallback
 * if an external host is temporarily unreachable.
 */
export function SafeImage({ src, alt, className = '', monogram }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const label =
      monogram ||
      alt
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 3)
        .toUpperCase();
    return (
      <div className={`media-fallback ${className}`} role="img" aria-label={alt}>
        <span className="media-fallback-mono">{label}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

interface EntityLogoProps {
  logoUrl?: string;
  monogram?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Official event / venue / crew emblem badge with automatic crisp monogram fallback.
 */
export function EntityLogo({
  logoUrl,
  monogram,
  name,
  size = 'md',
}: EntityLogoProps) {
  const [imgErr, setImgErr] = useState(false);

  const initials =
    monogram ||
    name
      .replace(/[^A-Za-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 3)
      .toUpperCase();

  return (
    <span
      className={`entity-logo entity-logo-${size}`}
      title={name}
      aria-hidden="true"
    >
      {logoUrl && !imgErr ? (
        <img
          src={logoUrl}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgErr(true)}
        />
      ) : (
        <span className="entity-logo-mono">{initials}</span>
      )}
    </span>
  );
}
