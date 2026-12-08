import { createContext, useContext } from 'react';
import type {
  AppSettings,
  BreakerProfile,
  Crew,
  NavView,
  Spot,
  ToastItem,
} from '../types';

export interface AtlasContextValue {
  view: NavView;
  setView: (v: NavView) => void;

  spots: Spot[];
  crews: Crew[];
  favorites: string[];
  rsvps: string[];
  joinedCrews: string[];
  profile: BreakerProfile | null;
  settings: AppSettings;
  firebaseReady: boolean;

  selectedSpot: Spot | null;
  setSelectedSpot: (spot: Spot | null) => void;
  focusedCoords: { lat: number; lng: number; zoom?: number; ts: number } | null;
  focusOnSpot: (spot: Spot) => void;

  isAddSpotOpen: boolean;
  openAddSpot: () => void;
  closeAddSpot: () => void;
  isPickingLocation: boolean;
  pickedCoords: { lat: number; lng: number } | null;
  startLocationPick: () => void;
  completeLocationPick: (lat: number, lng: number) => void;
  cancelLocationPick: () => void;

  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;

  toggleFavorite: (spotId: string) => void;
  toggleRsvp: (spotId: string) => void;
  toggleJoinCrew: (crewId: string) => void;
  addReview: (spotId: string, rating: number, text: string) => void;
  addSpot: (
    draft: Omit<Spot, 'id' | 'source' | 'reviews' | 'rsvpCount'>
  ) => Promise<void>;
  addCrew: (draft: Omit<Crew, 'id' | 'isCustom'>) => Promise<void>;

  loginWithGoogle: () => Promise<void>;
  loginAsLocalBreaker: (displayName: string, city?: string, country?: string) => void;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<BreakerProfile>) => Promise<void>;

  updateSettings: (updates: Partial<AppSettings>) => void;
  exportData: () => void;
  importData: (jsonText: string) => void;
  resetLocalData: () => void;

  toasts: ToastItem[];
  pushToast: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
}

export const AtlasContext = createContext<AtlasContextValue | null>(null);

export function useAtlas(): AtlasContextValue {
  const ctx = useContext(AtlasContext);
  if (!ctx) throw new Error('useAtlas must be used inside AtlasProvider');
  return ctx;
}
