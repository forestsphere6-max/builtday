import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuth } from '../lib/firebase';
import { getProfile } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(undefined); // undefined = loading
  const [profile, setProfile]           = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  useEffect(() => {
    const unsub = onAuth(async (user) => {
      setFirebaseUser(user);
      if (user) {
        setLoadingProfile(true);
        const { data } = await getProfile(user.uid);
        setProfile(data || null);
        setLoadingProfile(false);
      } else {
        setProfile(null);
      }
    });
    return unsub;
  }, []);

  const refreshProfile = async () => {
    if (!firebaseUser) return;
    const { data } = await getProfile(firebaseUser.uid);
    setProfile(data || null);
  };

  const loading = firebaseUser === undefined || loadingProfile;

  return (
    <AuthContext.Provider
      value={{ firebaseUser, profile, loading, refreshProfile, setProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
