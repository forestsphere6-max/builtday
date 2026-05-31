import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  signInWithGoogle,
  signUpWithEmail,
  signInWithEmail,
} from '../lib/firebase';

export default function AuthPage() {
  const navigate      = useNavigate();
  const [params]      = useSearchParams();
  const [isSignup, setIsSignup] = useState(params.get('mode') === 'signup');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);

  useEffect(() => {
    setIsSignup(params.get('mode') === 'signup');
  }, [params]);

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate('/onboarding');
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') toast.error(err.message);
    } finally { setLoading(false); }
  };

  const handleEmail = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Fill in all fields.'); return; }
    setLoading(true);
    try {
      if (isSignup) await signUpWithEmail(email, password);
      else          await signInWithEmail(email, password);
      navigate('/onboarding');
    } catch (err) {
      toast.error(err.message.replace('Firebase: ', '').replace(/\s*\(.*\)/, ''));
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: 'var(--bg)' }}>
      {/* Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-4"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, var(--startup) 0%, transparent 60%)' }} />
      </div>

      <div className="relative w-full max-w-sm animate-scale-in">
        {/* Back */}
        <button onClick={() => navigate('/')}
          className="flex items-center gap-1.5 mb-8 font-mono text-xs transition-colors hover:text-text"
          style={{ color: 'var(--muted)' }}>
          <ArrowLeft size={12} /> Home
        </button>

        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <img src="/logo.svg" alt="Builtday" className="w-9 h-9" />
          <span className="font-display font-bold" style={{ fontSize: 16, color: 'var(--text)' }}>Builtday</span>
        </div>

        <h1 className="font-display font-black mb-1" style={{ fontSize: 22, color: 'var(--text)' }}>
          {isSignup ? 'Start your journey' : 'Welcome back'}
        </h1>
        <p className="font-body mb-8" style={{ color: 'var(--muted)', fontSize: 17 }}>
          {isSignup ? 'Create your builder profile.' : 'Continue building.'}
        </p>

        {/* Google */}
        <button
          onClick={handleGoogle}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 py-3 rounded-xl font-mono text-sm mb-6 transition-all hover:opacity-90 disabled:opacity-50"
          style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--text)' }}
        >
          <GoogleIcon />
          Continue with Google
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
          <span className="font-mono text-xs" style={{ color: 'var(--muted)' }}>or email</span>
          <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
        </div>

        {/* Email form */}
        <form onSubmit={handleEmail} className="flex flex-col gap-3">
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              style={{ paddingRight: 40 }}
            />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--muted)' }}>
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-mono text-sm font-medium mt-1 transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ background: 'var(--startup)', color: 'var(--bg)' }}
          >
            {loading ? 'Loading…' : isSignup ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        {/* Toggle */}
        <p className="text-center mt-6 font-mono text-xs" style={{ color: 'var(--muted)' }}>
          {isSignup ? 'Already have an account? ' : "Don't have an account? "}
          <button
            onClick={() => setIsSignup(!isSignup)}
            className="underline transition-colors hover:text-text"
            style={{ color: 'var(--text)' }}
          >
            {isSignup ? 'Sign in' : 'Sign up'}
          </button>
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}
