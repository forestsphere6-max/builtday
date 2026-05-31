import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Edit2, Check, X, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import MilestoneTimeline from '../components/MilestoneTimeline';
import { useAuth } from '../context/AuthContext';
import {
  getProfileByUsername, updateProfile,
  getUserPosts, getMilestones as getSupaMilestones,
  uploadAvatar,
} from '../lib/supabase';

export default function Profile() {
  const { username }         = useParams();
  const { firebaseUser, profile: myProfile, refreshProfile } = useAuth();
  const navigate             = useNavigate();

  const [viewed, setViewed]  = useState(null);
  const [posts, setPosts]    = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('posts');

  // Edit mode
  const [editing, setEditing]         = useState(false);
  const [editName, setEditName]       = useState('');
  const [editBio, setEditBio]         = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [avatarFile, setAvatarFile]   = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [saving, setSaving]           = useState(false);

  const isOwner = myProfile?.username === username;

  useEffect(() => {
    loadAll();
  }, [username]);

  const loadAll = async () => {
    setLoading(true);
    const { data: prof } = await getProfileByUsername(username);
    if (!prof) { navigate('/home'); return; }
    setViewed(prof);

    const [{ data: postsData }, { data: msData }] = await Promise.all([
      getUserPosts(prof.firebase_uid),
      getSupaMilestones(prof.firebase_uid),
    ]);
    setPosts(postsData || []);
    setMilestones(msData || []);
    setLoading(false);
  };

  const startEdit = () => {
    setEditName(viewed?.display_name || '');
    setEditBio(viewed?.bio || '');
    setEditLocation(viewed?.location || '');
    setAvatarPreview(viewed?.avatar_url || '');
    setAvatarFile(null);
    setEditing(true);
  };

  const cancelEdit = () => setEditing(false);

  const saveEdit = async () => {
    setSaving(true);
    try {
      let avatar_url = viewed?.avatar_url || null;
      if (avatarFile) {
        const { url, error } = await uploadAvatar(firebaseUser.uid, avatarFile);
        if (!error) avatar_url = url;
      }
      const { error } = await updateProfile(firebaseUser.uid, {
        display_name: editName.trim() || viewed?.username,
        bio: editBio.trim() || null,
        location: editLocation.trim() || null,
        avatar_url,
      });
      if (error) throw error;
      toast.success('Profile updated!');
      await refreshProfile();
      await loadAll();
      setEditing(false);
    } catch (err) {
      toast.error(err.message || 'Failed to save.');
    } finally { setSaving(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <Loader2 size={20} className="animate-spin" style={{ color: 'var(--muted)' }} />
      </div>
    );
  }
  if (!viewed) return null;

  const accentColor = viewed.project_type === 'startup' ? 'var(--startup)' : 'var(--notes)';

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Navbar onPostCreated={loadAll} />

      <div className="max-w-3xl mx-auto pt-20 pb-24 md:pb-8 px-4">
        {/* ── Profile header ── */}
        <div className="p-5 rounded-2xl mb-6 relative overflow-hidden"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          {/* Accent stripe */}
          <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
            style={{ background: `linear-gradient(to right, ${accentColor}, transparent)` }} />

          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              {editing ? (
                <label className="cursor-pointer">
                  <div className="avatar transition-opacity hover:opacity-80" style={{ width: 72, height: 72, fontSize: 26 }}>
                    {avatarPreview
                      ? <img src={avatarPreview} alt="avatar" className="avatar" style={{ width: 72, height: 72 }} />
                      : (editName || viewed.username)[0]?.toUpperCase()
                    }
                  </div>
                  <input type="file" accept="image/*" className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) { setAvatarFile(f); setAvatarPreview(URL.createObjectURL(f)); }
                    }} />
                </label>
              ) : viewed.avatar_url ? (
                <img src={viewed.avatar_url} alt="avatar" className="avatar" style={{ width: 72, height: 72 }} />
              ) : (
                <div className="avatar" style={{ width: 72, height: 72, fontSize: 26 }}>
                  {(viewed.display_name || viewed.username)[0].toUpperCase()}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              {editing ? (
                <div className="flex flex-col gap-2">
                  <input value={editName} onChange={(e) => setEditName(e.target.value)}
                    placeholder="Display name" style={{ fontSize: 15 }} />
                  <textarea value={editBio} onChange={(e) => setEditBio(e.target.value)}
                    placeholder="Bio" rows={2} className="resize-none" style={{ fontSize: 16 }} />
                  <input value={editLocation} onChange={(e) => setEditLocation(e.target.value)}
                    placeholder="Location" style={{ fontSize: 15 }} />
                  <div className="flex gap-2 mt-1">
                    <button onClick={saveEdit} disabled={saving}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg font-mono text-xs font-medium disabled:opacity-50"
                      style={{ background: accentColor, color: 'var(--bg)' }}>
                      <Check size={11} />{saving ? 'Saving…' : 'Save'}
                    </button>
                    <button onClick={cancelEdit}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg font-mono text-xs"
                      style={{ border: '1px solid var(--border)', color: 'var(--muted)' }}>
                      <X size={11} />Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="font-display font-bold" style={{ fontSize: 18, color: 'var(--text)' }}>
                      {viewed.display_name || viewed.username}
                    </h1>
                    <span className={`badge badge-${viewed.project_type}`}>
                      {viewed.project_type === 'startup' ? '🚀 Startup' : '📖 Notes'}
                    </span>
                    {isOwner && (
                      <button onClick={startEdit}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg font-mono text-xs transition-colors"
                        style={{ color: 'var(--muted)', border: '1px solid var(--border)' }}>
                        <Edit2 size={10} /> Edit
                      </button>
                    )}
                  </div>
                  <div className="font-mono text-xs mb-2" style={{ color: 'var(--muted)' }}>@{viewed.username}</div>
                  {viewed.bio && (
                    <p className="font-body mb-2" style={{ fontSize: 17, color: 'var(--text)', lineHeight: 1.5 }}>
                      {viewed.bio}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-3 font-mono text-xs" style={{ color: 'var(--muted)' }}>
                    {viewed.location && (
                      <span className="flex items-center gap-1"><MapPin size={10} />{viewed.location}</span>
                    )}
                    <span>Joined {format(new Date(viewed.created_at), 'MMM yyyy')}</span>
                    <span>{posts.length} posts</span>
                    <span>{milestones.length} milestones</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-1 mb-5 p-1 rounded-xl w-fit"
          style={{ background: 'var(--surface)' }}>
          {[
            { id: 'posts', label: `Posts (${posts.length})` },
            { id: 'milestones', label: `Milestones (${milestones.length})` },
          ].map(({ id, label }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className="px-4 py-1.5 rounded-lg font-mono text-xs transition-all"
              style={{
                background: activeTab === id ? 'var(--surface2)' : 'transparent',
                color: activeTab === id ? 'var(--text)' : 'var(--muted)',
              }}>
              {label}
            </button>
          ))}
        </div>

        {/* ── Content ── */}
        {activeTab === 'posts' && (
          posts.length === 0 ? (
            <p className="text-center py-16 font-mono text-sm" style={{ color: 'var(--muted)' }}>
              {isOwner ? 'No posts yet. Share your first update!' : 'No posts yet.'}
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} showAuthor={false} />
              ))}
            </div>
          )
        )}

        {activeTab === 'milestones' && (
          <div className="p-5 rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <MilestoneTimeline
              milestones={milestones}
              projectType={viewed.project_type}
              firebaseUid={viewed.firebase_uid}
              isOwner={isOwner}
              onRefresh={loadAll}
            />
          </div>
        )}
      </div>
    </div>
  );
}
