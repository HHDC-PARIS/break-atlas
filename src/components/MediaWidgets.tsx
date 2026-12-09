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

function formatInstagramUrl(handle: string): string {
  const clean = handle
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .replace(/\/+$/, '');
  return `https://www.instagram.com/${clean}/`;
}

function formatInstagramHandle(handle: string): string {
  const clean = handle
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .replace(/\/+$/, '');
  return clean ? `@${clean}` : '';
}

function InstagramGlyph({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function InstagramPill({
  handle,
  compact = false,
}: {
  handle?: string;
  compact?: boolean;
}) {
  if (!handle?.trim()) return null;
  const formatted = formatInstagramHandle(handle);
  if (!formatted) return null;

  return (
    <a
      href={formatInstagramUrl(handle)}
      target="_blank"
      rel="noreferrer"
      className={`ig-pill ${compact ? 'compact' : ''}`}
      title={`Open ${formatted} on Instagram`}
      onClick={(e) => e.stopPropagation()}
    >
      <InstagramGlyph size={compact ? 12 : 13} />
      <span>{formatted}</span>
    </a>
  );
}
