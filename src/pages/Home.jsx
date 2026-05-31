import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import { getPosts } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { NavLink } from 'react-router-dom';
import { MapPin, Loader2 } from 'lucide-react';

const FILTERS = ['all', 'startup', 'notes'];

export default function Home() {
  const { profile } = useAuth();
  const [posts, setPosts]   = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [page, setPage]     = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const loadPosts = useCallback(async (p = 0, reset = false) => {
    setLoading(true);
    const { data, error } = await getPosts({ type: filter, page: p, limit: 20 });
    if (!error && data) {
      setPosts((prev) => reset ? data : [...prev, ...data]);
      setHasMore(data.length === 20);
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    setPage(0);
    loadPosts(0, true);
  }, [filter]);

  const handleLoadMore = () => {
    const next = page + 1;
    setPage(next);
    loadPosts(next);
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar onPostCreated={() => loadPosts(0, true)} />

      <div className="max-w-5xl mx-auto pt-20 pb-24 md:pb-8 px-4">
        <div className="flex flex-col md:flex-row gap-6">

          {/* ── Left sidebar (desktop) ── */}
          <aside className="hidden md:block w-64 flex-shrink-0">
            <div className="sticky top-20">
              <ProfileCard profile={profile} />
            </div>
          </aside>

          {/* ── Main feed ── */}
          <main className="flex-1 min-w-0">
            {/* Filter tabs */}
            <div className="flex gap-1 mb-5 p-1 rounded-xl w-fit"
              style={{ background: 'var(--surface)' }}>
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className="px-4 py-1.5 rounded-lg font-mono text-xs capitalize transition-all"
                  style={{
                    background: filter === f ? 'var(--surface2)' : 'transparent',
                    color: filter === f
                      ? (f === 'startup' ? 'var(--startup)' : f === 'notes' ? 'var(--notes)' : 'var(--text)')
                      : 'var(--muted)',
                  }}
                >
                  {f === 'startup' ? '🚀 Startup' : f === 'notes' ? '📖 Notes' : 'All'}
                </button>
              ))}
            </div>

            {/* Feed */}
            {loading && posts.length === 0 ? (
              <div className="flex justify-center py-16">
                <Loader2 size={20} className="animate-spin" style={{ color: 'var(--muted)' }} />
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-16">
                <p className="font-mono text-sm mb-2" style={{ color: 'var(--muted)' }}>No posts yet.</p>
                <p className="font-mono text-xs" style={{ color: 'var(--muted)' }}>Be the first to post!</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {posts.map((post, i) => (
                  <div key={post.id} style={{ animationDelay: `${i * 30}ms` }}>
                    <PostCard post={post} />
                  </div>
                ))}
              </div>
            )}

            {hasMore && !loading && posts.length > 0 && (
              <div className="text-center mt-6">
                <button onClick={handleLoadMore}
                  className="px-6 py-2 rounded-xl font-mono text-xs transition-colors"
                  style={{ border: '1px solid var(--border)', color: 'var(--muted)' }}>
                  Load more
                </button>
              </div>
            )}

            {loading && posts.length > 0 && (
              <div className="flex justify-center mt-6">
                <Loader2 size={16} className="animate-spin" style={{ color: 'var(--muted)' }} />
              </div>
            )}
          </main>

          {/* ── Right sidebar (desktop) ── */}
          <aside className="hidden lg:block w-56 flex-shrink-0">
            <div className="sticky top-20">
              <QuickLinks />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function ProfileCard({ profile }) {
  if (!profile) return null;
  return (
    <div className="p-4 rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="flex items-center gap-3 mb-3">
        {profile.avatar_url
          ? <img src={profile.avatar_url} alt="avatar" className="avatar" style={{ width: 40, height: 40 }} />
          : <div className="avatar" style={{ width: 40, height: 40, fontSize: 15 }}>
              {(profile.display_name || profile.username)[0].toUpperCase()}
            </div>
        }
        <div>
          <div className="font-display font-semibold text-xs" style={{ color: 'var(--text)' }}>
            {profile.display_name || profile.username}
          </div>
          <div className="font-mono text-xs" style={{ color: 'var(--muted)' }}>@{profile.username}</div>
        </div>
      </div>
      {profile.location && (
        <div className="flex items-center gap-1 font-mono text-xs mb-2" style={{ color: 'var(--muted)' }}>
          <MapPin size={10} /> {profile.location}
        </div>
      )}
      {profile.bio && (
        <p className="font-body text-sm" style={{ color: 'var(--muted)', fontSize: 15 }}>{profile.bio}</p>
      )}
      <div className="mt-3">
        <span className={`badge badge-${profile.project_type}`}>
          {profile.project_type === 'startup' ? '🚀 Startup' : '📖 Notes'}
        </span>
      </div>
      <NavLink to={`/u/${profile.username}`}
        className="block mt-3 text-center py-1.5 rounded-lg font-mono text-xs no-underline transition-colors"
        style={{ border: '1px solid var(--border)', color: 'var(--muted)' }}>
        View profile
      </NavLink>
    </div>
  );
}

function QuickLinks() {
  return (
    <div className="p-4 rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="font-mono text-xs mb-3" style={{ color: 'var(--muted)' }}>EXPLORE</div>
      <NavLink to="/trending"
        className="flex items-center gap-2 py-2 font-mono text-xs no-underline transition-colors hover:text-text"
        style={{ color: 'var(--text)' }}>
        📈 Trending
      </NavLink>
      <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="font-mono text-xs mb-2" style={{ color: 'var(--muted)' }}>REACTIONS</div>
        <div className="flex flex-col gap-1 font-mono" style={{ fontSize: 10, color: 'var(--muted)' }}>
          <span>🚀 Inspired · 😑 Common (Startups)</span>
          <span>💡 Helpful · 😵 Simple (Notes)</span>
        </div>
      </div>
    </div>
  );
}
