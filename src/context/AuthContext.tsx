import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import { UserPrivateProfile } from '../types/commerce';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  userProfile: UserPrivateProfile | null;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userProfile, setUserProfile] = useState<UserPrivateProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadUserMetadata = useCallback(async (currentUser: User) => {
    const emailMatchesBootstrap =
      currentUser.emailVerified &&
      currentUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

    let adminFlag = emailMatchesBootstrap;
    if (!adminFlag && currentUser.emailVerified) {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        adminFlag = adminSnap.exists();
      } catch {
        adminFlag = false;
      }
    }
    setIsAdmin(adminFlag);

    // Ensure user account doc & private shipping profile exist
    const userPath = `users/${currentUser.uid}`;
    try {
      const userSnap = await getDoc(doc(db, 'users', currentUser.uid));
      if (!userSnap.exists()) {
        const displayName = (currentUser.displayName || currentUser.email || 'Customer').slice(0, 100);
        await setDoc(doc(db, 'users', currentUser.uid), {
          displayName,
          role: 'customer',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }

    const profilePath = `users/${currentUser.uid}/private/profile`;
    try {
      const profileSnap = await getDoc(doc(db, 'users', currentUser.uid, 'private', 'profile'));
      if (profileSnap.exists()) {
        const data = profileSnap.data();
        setUserProfile({
          email: String(data.email ?? currentUser.email ?? ''),
          phone: String(data.phone ?? ''),
          shippingAddress: String(data.shippingAddress ?? ''),
          city: String(data.city ?? ''),
          postalCode: String(data.postalCode ?? ''),
        });
      } else {
        const initialProfile: UserPrivateProfile = {
          email: (currentUser.email || 'customer@example.com').slice(0, 160),
          phone: '',
          shippingAddress: '',
          city: '',
          postalCode: '',
        };
        await setDoc(doc(db, 'users', currentUser.uid, 'private', 'profile'), {
          ...initialProfile,
          updatedAt: serverTimestamp(),
        });
        setUserProfile(initialProfile);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, profilePath);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthError(null);
      if (firebaseUser) {
        void loadUserMetadata(firebaseUser).finally(() => {
          setAuthReady(true);
        });
      } else {
        setIsAdmin(false);
        setUserProfile(null);
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [loadUserMetadata]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to sign in with Google.';
      setAuthError(message);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    await loadUserMetadata(auth.currentUser);
  }, [loadUserMetadata]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        userProfile,
        authError,
        signInWithGoogle,
        signOutUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
