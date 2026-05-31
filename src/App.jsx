import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Landing    from './pages/Landing';
import AuthPage   from './pages/AuthPage';
import Onboarding from './pages/Onboarding';
import Home       from './pages/Home';
import Trending   from './pages/Trending';
import Profile    from './pages/Profile';

function Loader() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
      <div className="flex flex-col items-center gap-4">
        <img src="/logo.svg" alt="Builtday" className="w-12 h-12 animate-pulse" />
        <span className="font-mono text-xs" style={{ color: 'var(--muted)' }}>Loading…</span>
      </div>
    </div>
  );
}

function RequireAuth({ children }) {
  const { firebaseUser, profile, loading } = useAuth();
  if (loading) return <Loader />;
  if (!firebaseUser) return <Navigate to="/auth" replace />;
  if (!profile) return <Navigate to="/onboarding" replace />;
  return children;
}

function RequireNoAuth({ children }) {
  const { firebaseUser, profile, loading } = useAuth();
  if (loading) return <Loader />;
  if (firebaseUser && profile) return <Navigate to="/home" replace />;
  if (firebaseUser && !profile) return <Navigate to="/onboarding" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/"           element={<RequireNoAuth><Landing /></RequireNoAuth>} />
      <Route path="/auth"       element={<RequireNoAuth><AuthPage /></RequireNoAuth>} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/home"       element={<RequireAuth><Home /></RequireAuth>} />
      <Route path="/trending"   element={<RequireAuth><Trending /></RequireAuth>} />
      <Route path="/u/:username" element={<RequireAuth><Profile /></RequireAuth>} />
      <Route path="*"           element={<Navigate to="/" replace />} />
    </Routes>
  );
}
