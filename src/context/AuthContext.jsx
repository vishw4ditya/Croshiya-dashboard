import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [adminProfile, setAdminProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let unsubProfile = null;

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!firebaseUser) {
        setUser(null);
        setAdminProfile(null);
        setAuthLoading(false);
        return;
      }

      try {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        const userData = userSnap.exists() ? userSnap.data() : null;

        if (userData?.role === 'admin') {
          setUser(firebaseUser);
          setAdminProfile(userData);
          setAuthError('');

          // Keep adminProfile synced in real time with users/{uid}
          unsubProfile = onSnapshot(
            userRef,
            (snap) => {
              if (snap.exists()) {
                setAdminProfile(snap.data());
              }
            },
            (err) => console.warn('Admin profile listener:', err?.message)
          );
        } else {
          await signOut(auth);
          setUser(null);
          setAdminProfile(null);
          setAuthError('Access denied. This account does not have admin privileges.');
        }
      } catch (err) {
        console.error('Role verification error:', err);
        await signOut(auth);
        setUser(null);
        setAdminProfile(null);
        setAuthError('Unable to verify admin role from users collection.');
      } finally {
        setAuthLoading(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const login = async (email, password) => {
    setAuthError('');
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const userSnap = await getDoc(doc(db, 'users', cred.user.uid));
    const userData = userSnap.exists() ? userSnap.data() : null;

    if (userData?.role !== 'admin') {
      await signOut(auth);
      throw new Error('Access denied. Admin role required in users collection.');
    }

    setAdminProfile(userData);
    return cred.user;
  };

  const updateAdminProfile = async (updates) => {
    if (!user) return { ok: false, error: 'Not signed in' };
    const raw = {
      uid: user.uid,
      email: adminProfile?.email || user.email || '',
      role: 'admin',
      ...adminProfile,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    const payload = Object.fromEntries(
      Object.entries(raw).filter(([, v]) => v !== undefined)
    );
    try {
      await setDoc(doc(db, 'users', user.uid), payload, { merge: true });
      setAdminProfile(payload);
      return { ok: true };
    } catch (err) {
      console.error('Failed to update admin profile:', err);
      return { ok: false, error: err?.code || err?.message || 'Permission denied' };
    }
  };

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider
      value={{
        user,
        adminProfile,
        authLoading,
        authError,
        login,
        logout,
        updateAdminProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
