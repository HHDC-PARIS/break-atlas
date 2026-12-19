import type { AppSettings, BreakerProfile, Crew, ExportBundle, Spot, SpotReview } from '../types';

const KEYS = {
  customSpots: 'breakatlas.v2.customSpots',
  customCrews: 'breakatlas.v2.customCrews',
  favorites: 'breakatlas.v2.favorites',
  rsvps: 'breakatlas.v2.rsvps',
  joinedCrews: 'breakatlas.v2.joinedCrews',
  reviewsBySpot: 'breakatlas.v2.reviewsBySpot',
  profile: 'breakatlas.v2.profile',
  settings: 'breakatlas.v2.settings',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  accentColor: '#E84D24',
  mapBasemap: 'street',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Break Atlas: failed saving to localStorage', err);
  }
}

export const storage = {
  getCustomSpots: (): Spot[] => readJson<Spot[]>(KEYS.customSpots, []),
  setCustomSpots: (spots: Spot[]) => writeJson(KEYS.customSpots, spots),

  getCustomCrews: (): Crew[] => readJson<Crew[]>(KEYS.customCrews, []),
  setCustomCrews: (crews: Crew[]) => writeJson(KEYS.customCrews, crews),

  getFavorites: (): string[] => readJson<string[]>(KEYS.favorites, []),
  setFavorites: (ids: string[]) => writeJson(KEYS.favorites, ids),

  getRsvps: (): string[] => readJson<string[]>(KEYS.rsvps, []),
  setRsvps: (ids: string[]) => writeJson(KEYS.rsvps, ids),

  getJoinedCrews: (): string[] => readJson<string[]>(KEYS.joinedCrews, []),
  setJoinedCrews: (ids: string[]) => writeJson(KEYS.joinedCrews, ids),

  getReviewsBySpot: (): Record<string, SpotReview[]> =>
    readJson<Record<string, SpotReview[]>>(KEYS.reviewsBySpot, {}),
  setReviewsBySpot: (map: Record<string, SpotReview[]>) =>
    writeJson(KEYS.reviewsBySpot, map),

  getProfile: (): BreakerProfile | null =>
    readJson<BreakerProfile | null>(KEYS.profile, null),
  setProfile: (profile: BreakerProfile | null) => writeJson(KEYS.profile, profile),

  getSettings: (): AppSettings => ({
    ...DEFAULT_SETTINGS,
    ...readJson<Partial<AppSettings>>(KEYS.settings, DEFAULT_SETTINGS),
  }),
  setSettings: (settings: AppSettings) => writeJson(KEYS.settings, settings),

  clearAll: () => {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  },
};

export function getAverageRating(reviews: SpotReview[]): number {
  if (!reviews.length) return 0;
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  return Math.round((total / reviews.length) * 10) / 10;
}

export function getDirectionsUrl(lat: number, lng: number, label?: string): string {
  const dest = encodeURIComponent(`${lat},${lng}`);
  const queryParam = label ? `&query=${encodeURIComponent(label)}` : '';
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}${queryParam}`;
}

export function exportAtlasJson(bundle: ExportBundle): void {
  const blob = new Blob([JSON.stringify(bundle, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `break-atlas-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseImportJson(text: string): Partial<ExportBundle> {
  const parsed = JSON.parse(text) as unknown;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid JSON structure.');
  }
  return parsed as Partial<ExportBundle>;
}

export function downloadSpotIcs(spot: Spot): void {
  if (!spot.eventDate) return;
  const start = new Date(spot.eventDate);
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);

  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}Z$/, 'Z');

  const escapeIcs = (str: string) =>
    str.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

  const location = [spot.venue, spot.city, spot.country].filter(Boolean).join(', ');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Break Atlas//Breaking Events//EN',
    'BEGIN:VEVENT',
    `UID:${spot.id}@break-atlas`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${escapeIcs(spot.title)}`,
    `LOCATION:${escapeIcs(location)}`,
    `DESCRIPTION:${escapeIcs(`${spot.description} | Crew: ${spot.crew}`)}`,
    `GEO:${spot.lat};${spot.lng}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${spot.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
