import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';

const ADMIN_EMAIL = 'abiprayatujuh@gmail.com';

export type AdminSource = 'owner' | 'claim' | 'firestore' | null;

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isSigningIn: boolean;
  authError: string | null;
  isAdmin: boolean;
  canListAllFeedback: boolean;
  adminSource: AdminSource;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [canListAllFeedback, setCanListAllFeedback] = useState(false);
  const [adminSource, setAdminSource] = useState<AdminSource>(null);

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);

      if (!currentUser || !currentUser.emailVerified) {
        setIsAdmin(false);
        setCanListAllFeedback(false);
        setAdminSource(null);
        setAuthReady(true);
        return;
      }

      const resolveAdminStatus = async () => {
        try {
          if (currentUser.email === ADMIN_EMAIL) {
            if (!active) return;
            setIsAdmin(true);
            setCanListAllFeedback(true);
            setAdminSource('owner');
            setAuthReady(true);
            return;
          }

          const tokenResult = await currentUser.getIdTokenResult();
          const hasClaimAdmin =
            tokenResult.claims.admin === true || tokenResult.claims.role === 'admin';
          if (hasClaimAdmin) {
            if (!active) return;
            setIsAdmin(true);
            setCanListAllFeedback(true);
            setAdminSource('claim');
            setAuthReady(true);
            return;
          }

          const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
          if (!active) return;
          if (adminSnap.exists() && adminSnap.data()?.role === 'admin') {
            setIsAdmin(true);
            setCanListAllFeedback(false);
            setAdminSource('firestore');
          } else {
            setIsAdmin(false);
            setCanListAllFeedback(false);
            setAdminSource(null);
          }
        } catch {
          if (!active) return;
          setIsAdmin(false);
          setCanListAllFeedback(false);
          setAdminSource(null);
        } finally {
          if (active) {
            setAuthReady(true);
          }
        }
      };

      void resolveAdminStatus();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else {
        setAuthError('Gagal masuk dengan Google. Pastikan pop-up diizinkan lalu coba lagi.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    try {
      await signOut(auth);
    } catch {
      setAuthError('Gagal keluar dari akun.');
    }
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isSigningIn,
        authError,
        isAdmin,
        canListAllFeedback,
        adminSource,
        signInWithGoogle,
        signOutUser,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return ctx;
}
