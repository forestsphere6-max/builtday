import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { createProfile, updateProfile as updateSupabaseProfile, getIPLocation, uploadAvatar } from '../lib/supabase';

export default function Onboarding() {
  const navigate = useNavigate();
  const { firebaseUser, profile, refreshProfile } = useAuth();

  const [step, setStep]           = useState(profile ? 2 : 1); // 1=type, 2=details
  const [projectType, setProjectType] = useState(profile?.project_type || '');
  const [username, setUsername]   = useState(profile?.username || '');
  const [displayName, setDisplayName] = useState(profile?.display_name || firebaseUser?.displayName || '');
  const [bio, setBio]             = useState(profile?.bio || '');
  const [location, setLocation]   = useState(profile?.location || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(profile?.avatar_url || firebaseUser?.photoURL || '');
  const [loading, setLoading]     = useState(false);
  const [locating, setLocating]   = useState(false);

  useEffect(() => {
    if (!profile && !location) detectLocation();
  }, []);

  const detectLocation = async () => {
    setLocating(true);
    const loc = await getIPLocation();
    if (loc.label) setLocation(loc.label);
    setLocating(false);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleFinish = async () => {
    if (!username.trim()) { toast.error('Username required.'); return; }
    if (!/^[a-z0-9_]{3,20}$/.test(username.toLowerCase())) {
      toast.error('Username: 3-20 chars, letters/numbers/underscores only.');
      return;
    }
    setLoading(true);
    try {
      let avatar_url = profile?.avatar_url || firebaseUser?.photoURL || null;
      if (avatarFile) {
        const { url, error } = await uploadAvatar(firebaseUser.uid, avatarFile);
        if (!error) avatar_url = url;
      }
      const payload = {
        firebase_uid: firebaseUser.uid,
        username: username.toLowerCase().trim(),
        display_name: displayName.trim() || username.trim(),
        bio: bio.trim() || null,
        location: location.trim() || null,
        project_type: projectType,
        avatar_url,
      };
      if (profile) {
        const { error } = await updateSupabaseProfile(firebaseUser.uid, payload);
        if (error) throw error;
      } else {
        const { error } = await createProfile(payload);
        if (error) {
          if (error.code === '23505') throw new Error('Username already taken. Try another.');
          throw error;
        }
      }
      await refreshProfile();
      navigate('/home');
    } catch (err) {
      toast.error(err.message || 'Something went wrong.');
    } finally { setLoading(false); }
  };

  if (!firebaseUser) { navigate('/auth'); return null; }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8"
      style={{ background: 'var(--bg)' }}>
      <div className="relative w-full max-w-sm animate-scale-in">
        <div className="flex items-center gap-2 mb-8">
          <img src="/logo.svg" alt="Builtday" className="w-8 h-8" />
          <span className="font-display font-bold text-sm" style={{ color: 'var(--text)' }}>Builtday</span>
        </div>

        {/* Step 1: Project Type */}
        {step === 1 && (
          <div>
            <h1 className="font-display font-black mb-2" style={{ fontSize: 22, color: 'var(--text)' }}>
              What are you building?
            </h1>
            <p className="font-body mb-8" style={{ color: 'var(--muted)', fontSize: 17 }}>
              Choose your path. You can always post the other type too.
            </p>
            <div className="flex flex-col gap-3">
              {[
                {
                  type: 'startup',
                  emoji: '🚀',
                  title: 'Startup Founder',
                  desc: 'Track milestones, ship products, build in public.',
                  color: 'var(--startup)',
                },
                {
                  type: 'notes',
                  emoji: '📖',
                  title: 'Learner / Student',
                  desc: 'Document your journey, share breakthroughs, teach as you go.',
                  color: 'var(--notes)',
                },
              ].map(({ type, emoji, title, desc, color }) => (
                <button
                  key={type}
                  onClick={() => { setProjectType(type); setStep(2); }}
                  className="flex items-start gap-4 p-5 rounded-xl text-left transition-all hover:scale-[1.02]"
                  style={{
                    background: 'var(--surface)',
                    border: `1px solid ${projectType === type ? color + '60' : 'var(--border)'}`,
                  }}
                >
                  <span style={{ fontSize: 28 }}>{emoji}</span>
                  <div>
                    <div className="font-display font-semibold mb-1"
                      style={{ fontSize: 14, color: projectType === type ? color : 'var(--text)' }}>
                      {title}
                    </div>
                    <div className="font-body" style={{ fontSize: 15, color: 'var(--muted)' }}>{desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Profile details */}
        {step === 2 && (
          <div>
            <button onClick={() => setStep(1)}
              className="font-mono text-xs mb-6 transition-colors hover:text-text"
              style={{ color: 'var(--muted)' }}>← Change type</button>

            <h1 className="font-display font-black mb-2" style={{ fontSize: 22, color: 'var(--text)' }}>
              Set up your profile
            </h1>
            <p className="font-body mb-6" style={{ color: 'var(--muted)', fontSize: 17 }}>
              Tell the world who's building.
            </p>

            {/* Selected type */}
            <div className="flex items-center gap-2 mb-6">
              <span className={`badge badge-${projectType}`}>
                {projectType === 'startup' ? '🚀 Startup' : '📖 Notes'}
              </span>
            </div>

            {/* Avatar */}
            <div className="flex items-center gap-4 mb-5">
              <label className="cursor-pointer">
                <div className="avatar transition-opacity hover:opacity-80" style={{ width: 60, height: 60, fontSize: 22 }}>
                  {avatarPreview
                    ? <img src={avatarPreview} alt="avatar" className="avatar" style={{ width: 60, height: 60 }} />
                    : (displayName || username || '?')[0]?.toUpperCase()
                  }
                </div>
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
              <div>
                <div className="font-mono text-xs mb-0.5" style={{ color: 'var(--text)' }}>Profile photo</div>
                <div className="font-mono text-xs" style={{ color: 'var(--muted)' }}>Click to upload</div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <label className="block font-mono text-xs mb-1.5" style={{ color: 'var(--muted)' }}>
                  Username *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm"
                    style={{ color: 'var(--muted)' }}>@</span>
                  <input type="text" value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    placeholder="username" style={{ paddingLeft: '28px' }} />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs mb-1.5" style={{ color: 'var(--muted)' }}>Display Name</label>
                <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name" />
              </div>

              <div>
                <label className="block font-mono text-xs mb-1.5" style={{ color: 'var(--muted)' }}>Bio</label>
                <textarea value={bio} onChange={(e) => setBio(e.target.value)}
                  placeholder="Building in the open..." rows={3} className="resize-none" />
              </div>

              <div>
                <label className="block font-mono text-xs mb-1.5 flex items-center gap-1.5"
                  style={{ color: 'var(--muted)' }}>
                  <MapPin size={10} />
                  Location
                  {locating && <span className="animate-pulse">(detecting…)</span>}
                </label>
                <div className="flex gap-2">
                  <input type="text" value={location} onChange={(e) => setLocation(e.target.value)}
                    placeholder="City, Country" style={{ flex: 1 }} />
                  <button onClick={detectLocation} disabled={locating}
                    className="px-3 py-2 rounded-lg font-mono text-xs transition-colors disabled:opacity-40"
                    style={{ background: 'var(--surface2)', color: 'var(--muted)', border: '1px solid var(--border)', whiteSpace: 'nowrap' }}>
                    Detect
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={handleFinish}
              disabled={loading || !username}
              className="w-full mt-6 py-3 rounded-xl font-mono text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ background: projectType === 'startup' ? 'var(--startup)' : 'var(--notes)', color: 'var(--bg)' }}
            >
              {loading ? 'Saving…' : (
                <><Check size={14} /> Let's go</>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
