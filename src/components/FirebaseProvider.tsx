import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isBootstrapAdmin,
  OperationType,
} from '../lib/firebase';
import type { Language } from '../types';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authBusy: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

const MAX_DISPLAY_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 200;
const MAX_PHOTO_URL_LENGTH = 500;

function sanitizeDisplayName(user: User): string {
  const raw = (user.displayName ?? user.email?.split('@')[0] ?? 'Contributor').trim();
  const safe = raw.length > 0 ? raw : 'Contributor';
  return safe.slice(0, MAX_DISPLAY_NAME_LENGTH);
}

function getSafePreferredLang(): Language {
  if (typeof document !== 'undefined' && document.documentElement.lang === 'en') {
    return 'en';
  }
  return 'ar';
}

async function syncUserProfile(user: User): Promise<void> {
  if (!user.email || !user.emailVerified) return;

  const userDocPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const displayName = sanitizeDisplayName(user);
  const email = user.email.slice(0, MAX_EMAIL_LENGTH);
  const photoURL =
    user.photoURL && user.photoURL.length <= MAX_PHOTO_URL_LENGTH
      ? user.photoURL
      : undefined;

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName,
        email,
        preferredLang: getSafePreferredLang(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL !== undefined) {
        payload.photoURL = photoURL;
      }
      await setDoc(userRef, payload);
      return;
    }

    const existing = snap.data();
    const updates: Record<string, unknown> = {};
    if (existing.displayName !== displayName) {
      updates.displayName = displayName;
    }
    if (photoURL !== undefined && existing.photoURL !== photoURL) {
      updates.photoURL = photoURL;
    }
    if (Object.keys(updates).length > 0) {
      updates.updatedAt = serverTimestamp();
      await updateDoc(userRef, updates);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userDocPath);
  }
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [authBusy, setAuthBusy] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);

      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (isBootstrapAdmin(nextUser)) {
        setIsAdmin(true);
      } else if (nextUser.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          if (active) {
            setIsAdmin(adminSnap.exists());
          }
        } catch {
          if (active) {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }

      if (active) {
        setAuthReady(true);
      }

      // Sync profile once on sign-in without blocking UI readiness
      try {
        await syncUserProfile(nextUser);
      } catch {
        // Error is already logged with structured FirestoreErrorInfo
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code ?? '')
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/popup-blocked') {
        setAuthError('popup_blocked');
        return;
      }
      setAuthError('signin_failed');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
    } catch {
      setAuthError('signout_failed');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const value = useMemo<FirebaseContextValue>(
    () => ({
      user,
      authReady,
      isAdmin,
      authBusy,
      authError,
      signInWithGoogle,
      signOutUser,
      clearAuthError,
    }),
    [user, authReady, isAdmin, authBusy, authError, signInWithGoogle, signOutUser, clearAuthError]
  );

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
