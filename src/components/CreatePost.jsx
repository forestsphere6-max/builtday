import React, { useState, useRef } from 'react';
import { X, Image, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { createPost, uploadPostImage } from '../lib/supabase';
import { getMilestones } from '../lib/constants';

export default function CreatePost({ onClose, onCreated }) {
  const { firebaseUser, profile } = useAuth();
  const projectType = profile?.project_type || 'startup';
  const milestones  = getMilestones(projectType);

  const [title, setTitle]           = useState('');
  const [content, setContent]       = useState('');
  const [milestone, setMilestone]   = useState('');
  const [imageFile, setImageFile]   = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading]       = useState(false);
  const [showMilestones, setShowMilestones] = useState(false);
  const fileRef = useRef();

  const selectedMilestone = milestones.find((m) => m.id === milestone);

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (!content.trim()) { toast.error('Write something first.'); return; }
    setLoading(true);
    try {
      let image_url = null;
      if (imageFile) {
        const { url, error } = await uploadPostImage(firebaseUser.uid, imageFile);
        if (error) throw error;
        image_url = url;
      }
      const { error } = await createPost({
        firebase_uid: firebaseUser.uid,
        title: title.trim() || null,
        content: content.trim(),
        project_type: projectType,
        milestone: milestone || null,
        image_url,
      });
      if (error) throw error;
      toast.success('Posted!');
      onCreated();
    } catch (err) {
      toast.error(err.message || 'Failed to post.');
    } finally {
      setLoading(false);
    }
  };

  const accentColor = projectType === 'startup' ? 'var(--startup)' : 'var(--notes)';

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
        onClick={onClose} />

      {/* Sheet */}
      <div className="fixed z-50 left-0 right-0 bottom-0 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-lg animate-slide-up"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: '20px 20px 0 0',
          padding: '0',
          maxHeight: '92dvh',
          overflow: 'auto',
          '--md-radius': '16px',
        }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 md:hidden">
          <div className="w-10 h-1 rounded-full" style={{ background: 'var(--border)' }} />
        </div>

        <div className="p-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <span className={`badge badge-${projectType}`}>
                {projectType === 'startup' ? '🚀 Startup' : '📖 Notes'}
              </span>
              <span className="font-display font-semibold text-sm" style={{ color: 'var(--text)' }}>
                New post
              </span>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface2 transition-colors"
              style={{ color: 'var(--muted)' }}>
              <X size={16} />
            </button>
          </div>

          {/* Title */}
          <input
            type="text"
            placeholder="Title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mb-3 font-display"
            style={{ fontSize: 15, fontFamily: "'Unbounded', sans-serif" }}
          />

          {/* Content */}
          <textarea
            placeholder={projectType === 'startup'
              ? 'What did you build, ship, or learn today?'
              : 'What did you study, figure out, or get stuck on?'}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={5}
            className="mb-3 resize-none"
            style={{ fontSize: 18 }}
          />

          {/* Milestone picker */}
          <div className="mb-3">
            <button
              onClick={() => setShowMilestones(!showMilestones)}
              className="flex items-center justify-between w-full px-3 py-2.5 rounded-lg border transition-colors text-sm"
              style={{
                background: selectedMilestone ? `${accentColor}10` : 'var(--surface2)',
                border: `1px solid ${selectedMilestone ? accentColor + '40' : 'var(--border)'}`,
                color: selectedMilestone ? accentColor : 'var(--muted)',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
              }}
            >
              <span>
                {selectedMilestone
                  ? `${selectedMilestone.emoji} ${selectedMilestone.label}`
                  : '+ Tag a milestone (optional)'}
              </span>
              <ChevronDown size={13} className={`transition-transform ${showMilestones ? 'rotate-180' : ''}`} />
            </button>

            {showMilestones && (
              <div className="mt-1 rounded-lg border p-2 grid grid-cols-2 gap-1"
                style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                {milestone && (
                  <button
                    onClick={() => { setMilestone(''); setShowMilestones(false); }}
                    className="col-span-2 text-center py-1 text-xs font-mono rounded transition-colors hover:bg-surface"
                    style={{ color: 'var(--danger)', fontSize: 11 }}
                  >
                    ✕ Remove milestone
                  </button>
                )}
                {milestones.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => { setMilestone(m.id); setShowMilestones(false); }}
                    className="flex items-center gap-2 px-2 py-1.5 rounded text-left transition-colors hover:bg-surface"
                    style={{
                      color: milestone === m.id ? accentColor : 'var(--muted)',
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 11,
                      background: milestone === m.id ? `${accentColor}15` : 'transparent',
                    }}
                  >
                    <span>{m.emoji}</span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Image preview */}
          {imagePreview && (
            <div className="relative mb-3">
              <img src={imagePreview} alt="preview"
                className="w-full rounded-lg object-cover" style={{ maxHeight: 200 }} />
              <button
                onClick={() => { setImageFile(null); setImagePreview(''); }}
                className="absolute top-2 right-2 p-1 rounded-full"
                style={{ background: 'rgba(0,0,0,0.7)', color: 'white' }}
              >
                <X size={12} />
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid var(--border)' }}>
            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors font-mono text-xs"
              style={{ color: 'var(--muted)', background: 'var(--surface2)' }}
            >
              <Image size={13} />
              Image
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImage} />

            <button
              onClick={handleSubmit}
              disabled={loading || !content.trim()}
              className="flex items-center gap-2 px-6 py-2 rounded-lg font-mono text-sm font-medium transition-opacity disabled:opacity-40"
              style={{ background: accentColor, color: 'var(--bg)' }}
            >
              {loading ? 'Posting…' : 'Post'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
