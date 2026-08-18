import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager, 
  getFirestore,
  Firestore,
  doc, 
  getDoc, 
  setDoc, 
  onSnapshot 
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { BlogPostItem } from '../types';

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

let firestoreDb: Firestore;

try {
  firestoreDb = initializeFirestore(
    app,
    {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    },
    firebaseConfig.firestoreDatabaseId || undefined
  );
} catch (e) {
  console.warn('Persistent cache initialization note (using standard firestore):', e);
  firestoreDb = getFirestore(app, firebaseConfig.firestoreDatabaseId || undefined);
}

export const db = firestoreDb;

const TRACKER_DOC_PATH = 'tracker';
const TRACKER_DOC_ID = 'global_365';

export function subscribeToTrackerState(
  onUpdate: (posts: BlogPostItem[], lastUpdatedAt?: number) => void,
  onError?: (err: Error) => void
) {
  const docRef = doc(db, TRACKER_DOC_PATH, TRACKER_DOC_ID);
  
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data && Array.isArray(data.posts) && data.posts.length >= 365) {
          onUpdate(data.posts, data.updatedAt);
        }
      }
    },
    (error) => {
      console.warn('Firestore snapshot error:', error);
      if (onError) onError(error);
    }
  );
}

export async function loadCloudTrackerState(): Promise<{ posts: BlogPostItem[]; updatedAt?: number } | null> {
  try {
    const docRef = doc(db, TRACKER_DOC_PATH, TRACKER_DOC_ID);
    const snapshot = await getDoc(docRef);
    if (snapshot.exists()) {
      const data = snapshot.data();
      if (data && Array.isArray(data.posts) && data.posts.length >= 365) {
        return { posts: data.posts, updatedAt: data.updatedAt };
      }
    }
    return null;
  } catch (error) {
    console.warn('Error loading cloud tracker state:', error);
    return null;
  }
}

export async function saveCloudTrackerState(posts: BlogPostItem[]): Promise<boolean> {
  try {
    const docRef = doc(db, TRACKER_DOC_PATH, TRACKER_DOC_ID);
    await setDoc(
      docRef,
      {
        posts,
        updatedAt: Date.now(),
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    console.error('Error saving to Firebase Firestore:', error);
    return false;
  }
}
