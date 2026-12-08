import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppSettings,
  BreakerProfile,
  Crew,
  ExportBundle,
  NavView,
  Spot,
  SpotReview,
  ToastItem,
} from '../types';
import { CURATED_SPOTS, DEFAULT_COVER_BY_TYPE } from '../data/spots';
import { CURATED_CREWS, DEFAULT_CREW_IMAGE } from '../data/crews';
import {
  createFirestoreCrew,
  createFirestoreSpot,
  fetchFirestoreProfile,
  isFirebaseConfigured,
  saveFirestoreProfile,
  signInWithGoogle,
  signOutFirebase,
  subscribeToAuth,
  subscribeToFirestoreCrews,
  subscribeToFirestoreSpots,
} from '../services/firebase';
import {
  DEFAULT_SETTINGS,
  exportAtlasJson,
  parseImportJson,
  storage,
} from '../services/storage';
import { AtlasContext, type AtlasContextValue } from './atlasContext';

function getInitialDeepLinkSpot(): Spot | null {
  if (typeof window === 'undefined') return null;
  const spotParam = new URLSearchParams(window.location.search).get('spot');
  if (!spotParam) return null;
  const initialPool = [...CURATED_SPOTS, ...storage.getCustomSpots()];
  return initialPool.find((s) => s.id === spotParam) || null;
}

export function AtlasProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<NavView>('explore');
  const [firestoreSpots, setFirestoreSpots] = useState<Spot[]>([]);
  const [firestoreCrews, setFirestoreCrews] = useState<Crew[]>([]);
  const [customSpots, setCustomSpots] = useState<Spot[]>(() =>
    storage.getCustomSpots()
  );
  const [customCrews, setCustomCrews] = useState<Crew[]>(() =>
    storage.getCustomCrews()
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    storage.getFavorites()
  );
  const [rsvps, setRsvps] = useState<string[]>(() => storage.getRsvps());
  const [joinedCrews, setJoinedCrews] = useState<string[]>(() =>
    storage.getJoinedCrews()
  );
  const [reviewsBySpot, setReviewsBySpot] = useState<Record<string, SpotReview[]>>(
    () => storage.getReviewsBySpot()
  );
  const [profile, setProfile] = useState<BreakerProfile | null>(() =>
    storage.getProfile()
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    storage.getSettings()
  );

  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(
    () => getInitialDeepLinkSpot()?.id ?? null
  );
  const [focusedCoords, setFocusedCoords] = useState<{
    lat: number;
    lng: number;
    zoom?: number;
    ts: number;
  } | null>(() => {
    const spot = getInitialDeepLinkSpot();
    return spot ? { lat: spot.lat, lng: spot.lng, zoom: 13, ts: Date.now() } : null;
  });

  const [isAddSpotOpen, setIsAddSpotOpen] = useState(false);
  const [isPickingLocation, setIsPickingLocation] = useState(false);
  const [pickedCoords, setPickedCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Apply theme & accent tokens to documentElement
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.documentElement.style.setProperty('--accent', settings.accentColor);
    storage.setSettings(settings);
  }, [settings]);

  // Subscribe to Firebase Auth & Firestore when configured
  useEffect(() => {
    if (!isFirebaseConfigured) return;

    const unsubSpots = subscribeToFirestoreSpots(setFirestoreSpots);
    const unsubCrews = subscribeToFirestoreCrews(setFirestoreCrews);
    const unsubAuth = subscribeToAuth(async (fbUser) => {
      if (!fbUser) return;
      const remote = await fetchFirestoreProfile(fbUser.uid);
      const merged: BreakerProfile = {
        uid: fbUser.uid,
        displayName: remote?.displayName || fbUser.displayName || 'Breaker',
        email: fbUser.email || '',
        photoURL: fbUser.photoURL || '',
        bio: remote?.bio || '',
        city: remote?.city || '',
        country: remote?.country || '',
        breakingStyle: remote?.breakingStyle || 'All-around',
        yearsExperience: remote?.yearsExperience ?? 0,
        homeCrew: remote?.homeCrew || '',
        socialLinks: remote?.socialLinks || {
          instagram: '',
          youtube: '',
          tiktok: '',
        },
        visibility: remote?.visibility || 'public',
        authMode: 'google',
      };
      setProfile(merged);
      storage.setProfile(merged);
    });

    return () => {
      unsubSpots();
      unsubCrews();
      unsubAuth();
    };
  }, []);

  // Merge spots (Firestore + Local custom + Curated), enriching with local reviews & RSVP deltas
  const spots = useMemo<Spot[]>(() => {
    const mergedMap = new Map<string, Spot>();
    for (const s of [...CURATED_SPOTS, ...customSpots, ...firestoreSpots]) {
      mergedMap.set(s.id, s);
    }
    return Array.from(mergedMap.values()).map((spot) => {
      const localReviews = reviewsBySpot[spot.id] || [];
      const hasRsvp = rsvps.includes(spot.id);
      return {
        ...spot,
        reviews: [...localReviews, ...spot.reviews],
        rsvpCount: spot.rsvpCount + (hasRsvp ? 1 : 0),
      };
    });
  }, [customSpots, firestoreSpots, reviewsBySpot, rsvps]);

  const crews = useMemo<Crew[]>(() => {
    const map = new Map<string, Crew>();
    for (const c of [...CURATED_CREWS, ...customCrews, ...firestoreCrews]) {
      map.set(c.id, c);
    }
    return Array.from(map.values());
  }, [customCrews, firestoreCrews]);

  const selectedSpot = useMemo(
    () => spots.find((s) => s.id === selectedSpotId) || null,
    [spots, selectedSpotId]
  );

  const setSelectedSpot = useCallback((spot: Spot | null) => {
    setSelectedSpotId(spot ? spot.id : null);
  }, []);

  const navigateView = useCallback((nextView: NavView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const focusOnSpot = useCallback((spot: Spot) => {
    navigateView('explore');
    setFocusedCoords({ lat: spot.lat, lng: spot.lng, zoom: 13, ts: Date.now() });
  }, [navigateView]);

  const toggleFavorite = useCallback(
    (spotId: string) => {
      const exists = favorites.includes(spotId);
      const next = exists
        ? favorites.filter((id) => id !== spotId)
        : [...favorites, spotId];
      setFavorites(next);
      storage.setFavorites(next);
      pushToast(
        exists ? 'Removed from favorites' : 'Saved to favorites',
        exists ? 'info' : 'success'
      );
    },
    [favorites, pushToast]
  );

  const toggleRsvp = useCallback(
    (spotId: string) => {
      const exists = rsvps.includes(spotId);
      const next = exists ? rsvps.filter((id) => id !== spotId) : [...rsvps, spotId];
      setRsvps(next);
      storage.setRsvps(next);
      pushToast(
        exists ? 'RSVP cancelled' : "You're on the list! RSVP confirmed",
        exists ? 'info' : 'success'
      );
    },
    [rsvps, pushToast]
  );

  const toggleJoinCrew = useCallback(
    (crewId: string) => {
      const crew = crews.find((c) => c.id === crewId);
      const exists = joinedCrews.includes(crewId);
      const next = exists
        ? joinedCrews.filter((id) => id !== crewId)
        : [...joinedCrews, crewId];
      setJoinedCrews(next);
      storage.setJoinedCrews(next);
      pushToast(
        exists
          ? `Left ${crew?.name || 'crew'}`
          : `Joined ${crew?.name || 'crew'}`,
        exists ? 'info' : 'success'
      );
    },
    [crews, joinedCrews, pushToast]
  );

  const addReview = useCallback(
    (spotId: string, rating: number, text: string) => {
      const author = profile?.displayName || 'Guest Breaker';
      const review: SpotReview = {
        id: `rev-${Date.now()}`,
        author,
        rating,
        text: text.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
      };
      const next = {
        ...reviewsBySpot,
        [spotId]: [review, ...(reviewsBySpot[spotId] || [])],
      };
      setReviewsBySpot(next);
      storage.setReviewsBySpot(next);
      pushToast('Review posted', 'success');
    },
    [profile, reviewsBySpot, pushToast]
  );

  const addSpot = useCallback(
    async (draft: Omit<Spot, 'id' | 'source' | 'reviews' | 'rsvpCount'>) => {
      const sanitized: Omit<Spot, 'id' | 'source' | 'reviews' | 'rsvpCount'> = {
        ...draft,
        image: draft.image?.trim() || DEFAULT_COVER_BY_TYPE[draft.type],
        createdBy: profile?.uid || 'local-breaker',
        createdAt: new Date().toISOString(),
      };

      if (isFirebaseConfigured && profile?.authMode === 'google') {
        try {
          await createFirestoreSpot(sanitized);
          pushToast('Spot published to Break Atlas cloud!', 'success');
          setPickedCoords(null);
          setIsAddSpotOpen(false);
          setFocusedCoords({ lat: sanitized.lat, lng: sanitized.lng, zoom: 13, ts: Date.now() });
          return;
        } catch (err) {
          console.warn('Firestore write failed, saving locally instead:', err);
        }
      }

      const localSpot: Spot = {
        ...sanitized,
        id: `local-${Date.now()}`,
        reviews: [],
        rsvpCount: 1,
        source: 'community',
      };
      setCustomSpots((prev) => {
        const next = [localSpot, ...prev];
        storage.setCustomSpots(next);
        return next;
      });
      setPickedCoords(null);
      setIsAddSpotOpen(false);
      setFocusedCoords({ lat: localSpot.lat, lng: localSpot.lng, zoom: 13, ts: Date.now() });
      pushToast('Spot added to your Atlas!', 'success');
    },
    [profile, pushToast]
  );

  const addCrew = useCallback(
    async (draft: Omit<Crew, 'id' | 'isCustom'>) => {
      const sanitized = {
        ...draft,
        image: draft.image?.trim() || DEFAULT_CREW_IMAGE,
      };
      if (isFirebaseConfigured && profile?.authMode === 'google') {
        try {
          const id = await createFirestoreCrew(sanitized);
          setJoinedCrews((prev) => {
            const next = [...prev, id];
            storage.setJoinedCrews(next);
            return next;
          });
          pushToast(`Crew "${sanitized.name}" published!`, 'success');
          return;
        } catch (err) {
          console.warn('Firestore crew write failed, saving locally:', err);
        }
      }
      const localCrew: Crew = {
        ...sanitized,
        id: `crew-local-${Date.now()}`,
        isCustom: true,
      };
      setCustomCrews((prev) => {
        const next = [localCrew, ...prev];
        storage.setCustomCrews(next);
        return next;
      });
      setJoinedCrews((prev) => {
        const next = [...prev, localCrew.id];
        storage.setJoinedCrews(next);
        return next;
      });
      pushToast(`Crew "${localCrew.name}" created!`, 'success');
    },
    [profile, pushToast]
  );

  const loginWithGoogle = useCallback(async () => {
    const user = await signInWithGoogle();
    setIsAuthModalOpen(false);
    pushToast(`Welcome back, ${user.displayName || 'Breaker'}!`, 'success');
  }, [pushToast]);

  const loginAsLocalBreaker = useCallback(
    (displayName: string, city = '', country = '') => {
      const next: BreakerProfile = {
        uid: `local-${Date.now()}`,
        displayName: displayName.trim() || 'Breaker',
        email: '',
        photoURL: '',
        bio: '',
        city: city.trim(),
        country: country.trim(),
        breakingStyle: 'All-around',
        yearsExperience: 2,
        homeCrew: '',
        socialLinks: { instagram: '', youtube: '', tiktok: '' },
        visibility: 'public',
        authMode: 'local',
      };
      setProfile(next);
      storage.setProfile(next);
      setIsAuthModalOpen(false);
      pushToast(`Signed in locally as ${next.displayName}`, 'success');
    },
    [pushToast]
  );

  const logout = useCallback(async () => {
    if (profile?.authMode === 'google') {
      await signOutFirebase();
    }
    setProfile(null);
    storage.setProfile(null);
    pushToast('Signed out', 'info');
  }, [profile, pushToast]);

  const updateProfile = useCallback(
    async (updates: Partial<BreakerProfile>) => {
      if (!profile) return;
      const merged: BreakerProfile = {
        ...profile,
        ...updates,
        socialLinks: {
          ...profile.socialLinks,
          ...(updates.socialLinks || {}),
        },
      };
      setProfile(merged);
      storage.setProfile(merged);
      if (isFirebaseConfigured && merged.authMode === 'google') {
        try {
          await saveFirestoreProfile(merged);
        } catch (err) {
          console.warn('Could not sync profile to Firestore:', err);
        }
      }
      pushToast('Profile saved', 'success');
    },
    [profile, pushToast]
  );

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  const exportData = useCallback(() => {
    const bundle: ExportBundle = {
      version: 2,
      exportedAt: new Date().toISOString(),
      customSpots,
      customCrews,
      favorites,
      rsvps,
      joinedCrews,
      reviewsBySpot,
      profile,
      settings,
    };
    exportAtlasJson(bundle);
    pushToast('Exported Break Atlas JSON backup', 'success');
  }, [
    customSpots,
    customCrews,
    favorites,
    rsvps,
    joinedCrews,
    reviewsBySpot,
    profile,
    settings,
    pushToast,
  ]);

  const importData = useCallback(
    (jsonText: string) => {
      const data = parseImportJson(jsonText);
      if (Array.isArray(data.customSpots)) {
        setCustomSpots(data.customSpots);
        storage.setCustomSpots(data.customSpots);
      }
      if (Array.isArray(data.customCrews)) {
        setCustomCrews(data.customCrews);
        storage.setCustomCrews(data.customCrews);
      }
      if (Array.isArray(data.favorites)) {
        setFavorites(data.favorites);
        storage.setFavorites(data.favorites);
      }
      if (Array.isArray(data.rsvps)) {
        setRsvps(data.rsvps);
        storage.setRsvps(data.rsvps);
      }
      if (Array.isArray(data.joinedCrews)) {
        setJoinedCrews(data.joinedCrews);
        storage.setJoinedCrews(data.joinedCrews);
      }
      if (data.reviewsBySpot && typeof data.reviewsBySpot === 'object') {
        setReviewsBySpot(data.reviewsBySpot);
        storage.setReviewsBySpot(data.reviewsBySpot);
      }
      if (data.profile) {
        setProfile(data.profile);
        storage.setProfile(data.profile);
      }
      if (data.settings) {
        setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      }
      pushToast('Imported Break Atlas backup successfully!', 'success');
    },
    [pushToast]
  );

  const resetLocalData = useCallback(() => {
    storage.clearAll();
    setCustomSpots([]);
    setCustomCrews([]);
    setFavorites([]);
    setRsvps([]);
    setJoinedCrews([]);
    setReviewsBySpot({});
    setProfile(null);
    setSettings(DEFAULT_SETTINGS);
    pushToast('All local Break Atlas data has been reset', 'info');
  }, [pushToast]);

  const openAddSpot = useCallback(() => {
    setIsAddSpotOpen(true);
  }, []);

  const closeAddSpot = useCallback(() => {
    setIsAddSpotOpen(false);
    setIsPickingLocation(false);
  }, []);

  const startLocationPick = useCallback(() => {
    setView('explore');
    setIsAddSpotOpen(false);
    setIsPickingLocation(true);
    pushToast('Click anywhere on the map to drop your spot pin', 'info');
  }, [pushToast]);

  const completeLocationPick = useCallback(
    (lat: number, lng: number) => {
      setPickedCoords({ lat, lng });
      setIsPickingLocation(false);
      setIsAddSpotOpen(true);
      pushToast(`Pinned ${lat.toFixed(4)}, ${lng.toFixed(4)}`, 'success');
    },
    [pushToast]
  );

  const cancelLocationPick = useCallback(() => {
    setIsPickingLocation(false);
    setIsAddSpotOpen(true);
  }, []);

  const value: AtlasContextValue = {
    view,
    setView: navigateView,
    spots,
    crews,
    favorites,
    rsvps,
    joinedCrews,
    profile,
    settings,
    firebaseReady: isFirebaseConfigured,
    selectedSpot,
    setSelectedSpot,
    focusedCoords,
    focusOnSpot,
    isAddSpotOpen,
    openAddSpot,
    closeAddSpot,
    isPickingLocation,
    pickedCoords,
    startLocationPick,
    completeLocationPick,
    cancelLocationPick,
    isAuthModalOpen,
    openAuthModal: () => setIsAuthModalOpen(true),
    closeAuthModal: () => setIsAuthModalOpen(false),
    toggleFavorite,
    toggleRsvp,
    toggleJoinCrew,
    addReview,
    addSpot,
    addCrew,
    loginWithGoogle,
    loginAsLocalBreaker,
    logout,
    updateProfile,
    updateSettings,
    exportData,
    importData,
    resetLocalData,
    toasts,
    pushToast,
    dismissToast,
  };

  return <AtlasContext.Provider value={value}>{children}</AtlasContext.Provider>;
}
