import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Firestore,
} from 'firebase/firestore';
import type { BreakerProfile, Crew, Spot } from '../types';
import { DEFAULT_COVER_BY_TYPE } from '../data/spots';
import { DEFAULT_CREW_IMAGE } from '../data/crews';

const rawConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
};

const isPlaceholder = (value: string) =>
  !value || value.startsWith('YOUR_') || value.includes('placeholder');

export const isFirebaseConfigured = Boolean(
  !isPlaceholder(rawConfig.apiKey) &&
    !isPlaceholder(rawConfig.projectId) &&
    !isPlaceholder(rawConfig.appId)
);

export const firebaseProjectId = rawConfig.projectId || 'break-atlas';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let googleProvider: GoogleAuthProvider | null = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(rawConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    googleProvider = new GoogleAuthProvider();
  } catch (err) {
    console.warn('Break Atlas: Firebase init skipped, falling back to Local Mode.', err);
  }
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  if (!auth || !googleProvider) {
    throw new Error(
      'Firebase is not configured yet. Add VITE_FIREBASE_* variables to .env.local or continue with a Local Breaker Profile.'
    );
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export function subscribeToFirestoreSpots(
  onSpots: (spots: Spot[]) => void,
  onError?: (error: Error) => void
): () => void {
  if (!db) {
    onSpots([]);
    return () => {};
  }
  try {
    const q = query(collection(db, 'spots'), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const list: Spot[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          const type: Spot['type'] =
            d.type === 'jam' || d.type === 'cypher' ? d.type : 'spot';
          if (typeof d.lat !== 'number' || typeof d.lng !== 'number') return;
          list.push({
            id: docSnap.id,
            title: String(d.title || 'Untitled Spot'),
            type,
            continent: d.continent || 'Europe',
            country: String(d.country || 'Unknown'),
            city: String(d.city || 'Unknown'),
            venue: d.venue ? String(d.venue) : undefined,
            lat: d.lat,
            lng: d.lng,
            schedule: String(d.schedule || d.time || 'Schedule TBA'),
            eventDate: d.eventDate ? String(d.eventDate) : undefined,
            crew: String(d.crew || d.creatorName || 'Community'),
            contact: d.contact ? String(d.contact) : undefined,
            instagram: d.instagram ? String(d.instagram) : undefined,
            website: d.website ? String(d.website) : undefined,
            youtube: d.youtube ? String(d.youtube) : undefined,
            registrationUrl: d.registrationUrl ? String(d.registrationUrl) : undefined,
            transit: d.transit ? String(d.transit) : undefined,
            floorType: d.floorType ? String(d.floorType) : undefined,
            entryFee: d.entryFee ? String(d.entryFee) : undefined,
            tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
            description: String(d.description || d.desc || ''),
            image: d.image || d.img || DEFAULT_COVER_BY_TYPE[type],
            reviews: Array.isArray(d.reviews) ? d.reviews : [],
            rsvpCount: typeof d.rsvpCount === 'number' ? d.rsvpCount : 0,
            source: 'firestore',
            createdBy: d.createdBy ? String(d.createdBy) : undefined,
          });
        });
        onSpots(list);
      },
      (err) => {
        onError?.(err);
      }
    );
  } catch (err) {
    onError?.(err as Error);
    return () => {};
  }
}

export async function createFirestoreSpot(
  spot: Omit<Spot, 'id' | 'source' | 'reviews' | 'rsvpCount'>
): Promise<string> {
  if (!db) throw new Error('Firestore not configured');
  const ref = await addDoc(collection(db, 'spots'), {
    ...spot,
    time: spot.schedule,
    desc: spot.description,
    img: spot.image,
    reviews: [],
    rsvpCount: 1,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export function subscribeToFirestoreCrews(
  onCrews: (crews: Crew[]) => void
): () => void {
  if (!db) {
    onCrews([]);
    return () => {};
  }
  try {
    const q = query(collection(db, 'crews'), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const list: Crew[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          list.push({
            id: docSnap.id,
            name: String(d.name || 'Unnamed Crew'),
            city: String(d.city || ''),
            country: String(d.country || ''),
            continent: d.continent || 'Europe',
            founded: typeof d.founded === 'number' ? d.founded : undefined,
            membersCount: typeof d.membersCount === 'number' ? d.membersCount : 1,
            status: d.status || 'Community',
            style: String(d.style || 'All-around'),
            bio: String(d.bio || ''),
            homeSpot: d.homeSpot ? String(d.homeSpot) : undefined,
            instagram: d.instagram ? String(d.instagram) : '',
            website: d.website ? String(d.website) : undefined,
            youtube: d.youtube ? String(d.youtube) : undefined,
            wikiUrl: d.wikiUrl ? String(d.wikiUrl) : undefined,
            image: d.image || DEFAULT_CREW_IMAGE,
            isCustom: true,
          });
        });
        onCrews(list);
      },
      () => onCrews([])
    );
  } catch {
    return () => {};
  }
}

export async function createFirestoreCrew(crew: Omit<Crew, 'id'>): Promise<string> {
  if (!db) throw new Error('Firestore not configured');
  const ref = await addDoc(collection(db, 'crews'), {
    ...crew,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function fetchFirestoreProfile(
  uid: string
): Promise<Partial<BreakerProfile> | null> {
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      displayName: d.displayName,
      bio: d.bio,
      city: d.city,
      country: d.country,
      breakingStyle: d.breakingStyle,
      yearsExperience: typeof d.yearsExperience === 'number' ? d.yearsExperience : 0,
      homeCrew: d.homeCrew || '',
      socialLinks: {
        instagram: d.socialLinks?.instagram || '',
        youtube: d.socialLinks?.youtube || '',
        tiktok: d.socialLinks?.tiktok || '',
      },
      visibility: d.visibility || d.settings?.profileVisibility || 'public',
    };
  } catch {
    return null;
  }
}

export async function saveFirestoreProfile(profile: BreakerProfile): Promise<void> {
  if (!db) return;
  await setDoc(
    doc(db, 'users', profile.uid),
    {
      ...profile,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
