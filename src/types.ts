export type SpotType = 'spot' | 'jam' | 'cypher';

export type Continent =
  | 'Europe'
  | 'Asia'
  | 'North America'
  | 'South America'
  | 'Africa'
  | 'Oceania';

export type NavView =
  | 'explore'
  | 'calendar'
  | 'crews'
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
  floorType?: string;
  entryFee?: string;
  tags: string[];
  description: string;
  image: string;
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
  instagram?: string;
  image: string;
  isCustom?: boolean;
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
