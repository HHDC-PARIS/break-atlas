export type SpotType = 'spot' | 'jam' | 'cypher';

export type MapBasemap = 'dark' | 'street' | 'satellite';

export type Continent =
  | 'Europe'
  | 'Asia'
  | 'North America'
  | 'South America'
  | 'Africa'
  | 'Oceania';

export type NavView =
  | 'explore'
  | 'spots'
  | 'jams'
  | 'cyphers'
  | 'calendar'
  | 'crews'
  | 'feed'
  | 'favorites'
  | 'profile'
  | 'settings';

export type SortMode = 'region' | 'rating' | 'upcoming' | 'name';

export interface SpotReview {
  id: string;
  author: string;
  rating: number;
  text: string;
  createdAt: string;
}

export interface Spot {
  id: string;
  title: string;
  type: SpotType;
  continent: Continent;
  country: string;
  city: string;
  venue?: string;
  transit?: string;
  lat: number;
  lng: number;
  schedule: string;
  eventDate?: string; // ISO date string for Calendar view (jams & dated sessions)
  crew: string;
  contact?: string;
  instagram?: string;
  website?: string;
  youtube?: string;
  registrationUrl?: string; // Official and8.dance / ticketing / registration portal
  sourceUrl?: string; // Publicly verified reference source
  floorType?: string;
  entryFee?: string;
  categories?: string[]; // Battle formats e.g. 1v1, 2v2, Crew vs Crew
  tier?: 'World Championship' | 'International Major' | 'Regional Jam' | 'Local Session';
  tags: string[];
  description: string;
  image: string;
  logoUrl?: string;
  logoMonogram?: string;
  reviews: SpotReview[];
  rsvpCount: number;
  source?: 'curated' | 'community' | 'firestore';
  createdBy?: string;
  createdAt?: string;
}

export interface Crew {
  id: string;
  name: string;
  city: string;
  country: string;
  continent: Continent;
  founded?: number;
  membersCount: number;
  status: 'Legendary' | 'Elite' | 'Active' | 'Community';
  style: string;
  bio: string;
  homeSpot?: string;
  notableMembers?: string[];
  instagram: string;
  website?: string;
  youtube?: string;
  wikiUrl?: string;
  titles?: string[];
  image: string;
  logoUrl?: string;
  logoMonogram?: string;
  isCustom?: boolean;
}

export type FeedSourceKey =
  | 'wdsf'
  | 'redbull'
  | 'stance'
  | 'dancemogul'
  | 'undisputed'
  | 'and8'
  | 'laplace'
  | 'wire';

export type FeedSourceType =
  | 'Federation'
  | 'Video'
  | 'Journalism'
  | 'Event Portal'
  | 'Battle Series'
  | 'Cultural Hub';

export interface FeedArticle {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  sourceKey: FeedSourceKey;
  sourceType: FeedSourceType;
  category: 'Results' | 'Announcement' | 'Video' | 'Culture' | 'Calendar';
  publishedAt: string; // ISO timestamp
  image?: string;
  website?: string;
  youtube?: string;
  registrationUrl?: string;
  instagram?: string;
}

export interface SocialLinks {
  instagram: string;
  youtube: string;
  tiktok: string;
}

export interface BreakerProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  bio: string;
  city: string;
  country: string;
  breakingStyle: string;
  yearsExperience: number;
  homeCrew: string;
  socialLinks: SocialLinks;
  visibility: 'public' | 'private';
  authMode: 'google' | 'local';
}

export interface AppSettings {
  theme: 'dark' | 'light';
  accentColor: string;
  mapBasemap: MapBasemap;
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'warning';
}

export interface ExportBundle {
  version: number;
  exportedAt: string;
  customSpots: Spot[];
  customCrews: Crew[];
  favorites: string[];
  rsvps: string[];
  joinedCrews: string[];
  reviewsBySpot: Record<string, SpotReview[]>;
  profile: BreakerProfile | null;
  settings: AppSettings;
}
