import { useState } from 'react';
import { BookOpen, Globe, Ticket } from 'lucide-react';
import { resolveMediaUrl } from '../data/media';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  monogram?: string;
}

/**
 * Displays a real venue/event/crew photo with a clean typographic fallback
 * if an image cannot be loaded.
 */
export function SafeImage({ src, alt, className = '', monogram }: SafeImageProps) {
  const resolved = resolveMediaUrl(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = !resolved || failedSrc === resolved;

  if (failed) {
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
      src={resolved}
      alt={alt}
      className={className}
      decoding="async"
      onError={() => setFailedSrc(resolved)}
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
  const resolved = resolveMediaUrl(logoUrl);
  const [failedLogo, setFailedLogo] = useState<string | null>(null);
  const showImage = Boolean(resolved && failedLogo !== resolved);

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
      {showImage ? (
        <img
          src={resolved}
          alt=""
          decoding="async"
          onError={() => setFailedLogo(resolved)}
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

function YouTubeGlyph({ size }: { size: number }) {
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
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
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

interface PublicLinksBarProps {
  website?: string;
  registrationUrl?: string;
  youtube?: string;
  instagram?: string;
  wikiUrl?: string;
  compact?: boolean;
  maxLinks?: number;
}

/**
 * Multi-platform public resource pills (Official Website, and8.dance Brackets,
 * YouTube, Wikipedia/Archive, Instagram) so every entity surfaces all verified sources.
 */
export function PublicLinksBar({
  website,
  registrationUrl,
  youtube,
  instagram,
  wikiUrl,
  compact = true,
  maxLinks,
}: PublicLinksBarProps) {
  const iconSize = compact ? 12 : 13;
  const pills: {
    key: string;
    href: string;
    label: string;
    title: string;
    tone: string;
    icon: React.ReactNode;
  }[] = [];

  if (registrationUrl) {
    const isAnd8 = registrationUrl.includes('and8.dance');
    pills.push({
      key: 'reg',
      href: registrationUrl,
      label: isAnd8 ? 'and8.dance' : 'Register',
      title: isAnd8 ? 'Open official brackets & registration on and8.dance' : 'Official registration / tickets',
      tone: 'and8',
      icon: <Ticket size={iconSize} />,
    });
  }

  if (website) {
    let hostLabel = 'Website';
    try {
      hostLabel = new URL(website).hostname.replace(/^www\./, '');
    } catch {
      hostLabel = 'Website';
    }
    pills.push({
      key: 'web',
      href: website,
      label: compact ? 'Web' : hostLabel,
      title: `Visit official website (${hostLabel})`,
      tone: 'web',
      icon: <Globe size={iconSize} />,
    });
  }

  if (youtube) {
    pills.push({
      key: 'yt',
      href: youtube,
      label: 'YouTube',
      title: 'Watch official battles & footage on YouTube',
      tone: 'yt',
      icon: <YouTubeGlyph size={iconSize} />,
    });
  }

  if (wikiUrl) {
    pills.push({
      key: 'wiki',
      href: wikiUrl,
      label: 'Archive',
      title: 'Read public breaking history & archive',
      tone: 'wiki',
      icon: <BookOpen size={iconSize} />,
    });
  }

  const shownPills = maxLinks ? pills.slice(0, maxLinks) : pills;

  return (
    <div className="public-links-bar" onClick={(e) => e.stopPropagation()}>
      {shownPills.map((p) => (
        <a
          key={p.key}
          href={p.href}
          target="_blank"
          rel="noreferrer"
          className={`source-pill source-pill-${p.tone} ${compact ? 'compact' : ''}`}
          title={p.title}
        >
          {p.icon}
          <span>{p.label}</span>
        </a>
      ))}
      {instagram && <InstagramPill handle={instagram} compact={compact} />}
    </div>
  );
}
