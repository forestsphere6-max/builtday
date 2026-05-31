import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, TrendingUp, User, LogOut, Plus, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logOut } from '../lib/firebase';
import CreatePost from './CreatePost';

export default function Navbar({ onPostCreated }) {
  const { profile } = useAuth();
  const navigate    = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const [menuOpen, setMenuOpen]     = useState(false);

  const handleLogout = async () => {
    await logOut();
    navigate('/');
  };

  const navItems = [
    { to: '/home',     icon: Home,       label: 'Home'     },
    { to: '/trending', icon: TrendingUp, label: 'Trending' },
    { to: `/u/${profile?.username}`, icon: User, label: 'Profile' },
  ];

  const AvatarEl = ({ size = 32 }) => profile?.avatar_url ? (
    <img src={profile.avatar_url} alt="avatar"
      className="avatar" style={{ width: size, height: size }} />
  ) : (
    <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {(profile?.display_name || profile?.username || '?')[0].toUpperCase()}
    </div>
  );

  return (
    <>
      {/* ── Desktop top navbar ── */}
      <nav className="hidden md:flex fixed top-0 left-0 right-0 z-40 items-center justify-between px-6 h-14 glass border-b"
        style={{ borderColor: 'var(--border)' }}>
        {/* Logo */}
        <NavLink to="/home" className="flex items-center gap-2 no-underline">
          <img src="/logo.svg" alt="Builtday" className="w-7 h-7" />
          <span className="font-display font-700 text-sm tracking-tight" style={{ color: 'var(--text)' }}>
            Builtday
          </span>
        </NavLink>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono text-xs transition-colors no-underline ${
                  isActive
                    ? 'text-text bg-surface2'
                    : 'text-muted hover:text-text'
                }`
              }
              style={({ isActive }) => ({
                color: isActive ? 'var(--text)' : 'var(--muted)',
                background: isActive ? 'var(--surface2)' : 'transparent',
              })}
            >
              <Icon size={14} />
              {label}
            </NavLink>
          ))}
        </div>

        {/* Right: create + avatar */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg font-mono text-xs font-medium transition-opacity hover:opacity-80"
            style={{ background: 'var(--startup)', color: 'var(--bg)' }}
          >
            <Plus size={13} />
            Post
          </button>
          <button onClick={handleLogout}
            className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs transition-colors hover:text-danger font-mono"
            style={{ color: 'var(--muted)' }}
          >
            <LogOut size={13} />
          </button>
          <NavLink to={`/u/${profile?.username}`}>
            <AvatarEl size={30} />
          </NavLink>
        </div>
      </nav>

      {/* ── Mobile top bar ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 h-14 glass border-b"
        style={{ borderColor: 'var(--border)' }}>
        <NavLink to="/home" className="flex items-center gap-2 no-underline">
          <img src="/logo.svg" alt="Builtday" className="w-7 h-7" />
          <span className="font-display font-bold text-sm" style={{ color: 'var(--text)' }}>Builtday</span>
        </NavLink>
        <div className="flex items-center gap-3">
          <NavLink to={`/u/${profile?.username}`}><AvatarEl size={28} /></NavLink>
        </div>
      </div>

      {/* ── Mobile bottom nav ── */}
      <nav className="mobile-nav md:hidden">
        {navItems.slice(0, 2).map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `mobile-nav-btn ${isActive ? 'active' : ''}`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
        <button className="mobile-nav-btn create-btn" onClick={() => setShowCreate(true)}>
          <Plus size={18} />
          Post
        </button>
        <NavLink to={`/u/${profile?.username}`}
          className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}>
          <User size={18} />
          Me
        </NavLink>
        <button className="mobile-nav-btn" onClick={handleLogout} style={{ color: 'var(--muted)' }}>
          <LogOut size={18} />
          Out
        </button>
      </nav>

      {showCreate && (
        <CreatePost
          onClose={() => setShowCreate(false)}
          onCreated={() => { setShowCreate(false); onPostCreated?.(); }}
        />
      )}
    </>
  );
}
