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
  lat: number;
  lng: number;
  schedule: string;
  eventDate?: string; // ISO date string for Calendar view (jams & dated sessions)
  crew: string;
  contact?: string;
  instagram?: string;
  website?: string;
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
  instagram: string;
  website?: string;
  titles?: string[];
  image: string;
  logoUrl?: string;
  logoMonogram?: string;
  isCustom?: boolean;
}

export interface FeedArticle {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  sourceKey: 'wire' | 'wdsf' | 'redbull' | 'stance' | 'undisputed';
  category: 'Results' | 'Announcement' | 'Video' | 'Culture';
  publishedAt: string; // ISO timestamp
  image?: string;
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
