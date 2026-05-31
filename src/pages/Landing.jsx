import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Zap, Users, TrendingUp } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <img src="/logo.svg" alt="Builtday" className="w-8 h-8" />
          <span className="font-display font-bold text-sm" style={{ color: 'var(--text)' }}>Builtday</span>
        </div>
        <button
          onClick={() => navigate('/auth')}
          className="px-4 py-1.5 rounded-lg border font-mono text-xs transition-colors hover:border-muted"
          style={{ border: '1px solid var(--border)', color: 'var(--muted)' }}
        >
          Sign in
        </button>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        {/* Glow orbs */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-5 blur-3xl"
            style={{ background: 'var(--startup)' }} />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-5 blur-3xl"
            style={{ background: 'var(--notes)' }} />
        </div>

        <div className="relative max-w-2xl animate-fade-in">
          <div className="mb-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full border font-mono text-xs"
            style={{ border: '1px solid var(--border)', color: 'var(--muted)' }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--notes)' }} />
            Build in public. Log every day.
          </div>

          <h1 className="font-display font-black mb-6 leading-none"
            style={{ fontSize: 'clamp(36px, 8vw, 72px)', color: 'var(--text)', letterSpacing: '-0.02em' }}>
            Your builder's<br />
            <span style={{ color: 'var(--startup)' }}>daily journal</span>
          </h1>

          <p className="font-body mb-10 mx-auto" style={{ color: 'var(--muted)', fontSize: 20, maxWidth: 480 }}>
            Track milestones. Share progress. Inspire others — whether you're{' '}
            <em>building a startup</em> or <em>learning something new</em>.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => navigate('/auth?mode=signup&type=startup')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-mono text-sm font-medium transition-all hover:opacity-90 w-full sm:w-auto justify-center"
              style={{ background: 'var(--startup)', color: 'var(--bg)' }}
            >
              🚀 I'm a Founder
              <ArrowRight size={14} />
            </button>
            <button
              onClick={() => navigate('/auth?mode=signup&type=notes')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-mono text-sm font-medium transition-all hover:opacity-90 w-full sm:w-auto justify-center"
              style={{
                background: 'transparent',
                color: 'var(--notes)',
                border: '1px solid rgba(45,212,191,0.4)',
              }}
            >
              📖 I'm a Learner
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Feature highlights */}
        <div className="relative mt-24 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl w-full animate-slide-up"
          style={{ animationDelay: '0.2s' }}>
          {[
            { icon: Zap, title: 'Milestone Timeline', desc: 'Log every win — from first user to fire sale.', color: 'var(--startup)' },
            { icon: TrendingUp, title: 'No Vanity Metrics', desc: 'Inspired or Common. Helpful or Simple. Real signals.', color: 'var(--notes)' },
            { icon: Users, title: 'Build in Public', desc: 'See who's building near you. Share your journey.', color: 'var(--startup)' },
          ].map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="p-5 rounded-xl text-left"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
                style={{ background: `${color}18` }}>
                <Icon size={16} style={{ color }} />
              </div>
              <div className="font-display font-semibold mb-1" style={{ fontSize: 13, color: 'var(--text)' }}>{title}</div>
              <div className="font-body" style={{ fontSize: 15, color: 'var(--muted)' }}>{desc}</div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 font-mono text-xs" style={{ color: 'var(--muted)' }}>
        © {new Date().getFullYear()} Builtday · Build every day
      </footer>
    </div>
  );
}
