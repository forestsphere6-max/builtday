import React, { useState, useEffect } from 'react';
import { TrendingUp, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import { getTrendingPosts } from '../lib/supabase';

const FILTERS = ['all', 'startup', 'notes'];

export default function Trending() {
  const [posts, setPosts]   = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, [filter]);

  const load = async () => {
    setLoading(true);
    const { data } = await getTrendingPosts({ type: filter });
    setPosts(data || []);
    setLoading(false);
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar onPostCreated={load} />

      <div className="max-w-2xl mx-auto pt-20 pb-24 md:pb-8 px-4">
        {/* Header */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(245,166,35,0.15)' }}>
            <TrendingUp size={16} style={{ color: 'var(--startup)' }} />
          </div>
          <div>
            <h1 className="font-display font-bold" style={{ fontSize: 18, color: 'var(--text)' }}>Trending</h1>
            <p className="font-mono text-xs" style={{ color: 'var(--muted)' }}>Most inspired posts this week</p>
          </div>
        </div>

        {/* Filter */}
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

        {/* Posts */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 size={20} className="animate-spin" style={{ color: 'var(--muted)' }} />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16">
            <p className="font-mono text-sm" style={{ color: 'var(--muted)' }}>Nothing trending yet. Be the spark.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {posts.map((post, i) => (
              <div key={post.id} className="relative">
                {/* Rank badge */}
                {i < 3 && (
                  <div className="absolute -top-2 -left-2 z-10 w-6 h-6 rounded-full flex items-center justify-center font-display font-black text-xs"
                    style={{
                      background: i === 0 ? '#f5a623' : i === 1 ? '#9ca3af' : '#b45309',
                      color: '#080706',
                    }}>
                    {i + 1}
                  </div>
                )}
                <PostCard post={post} />
                {post.score > 0 && (
                  <div className="mt-1 text-right font-mono"
                    style={{ fontSize: 10, color: 'var(--muted)' }}>
                    {post.score} 🚀 reactions
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
