import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { MapPin, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { getReactions, upsertReaction } from '../lib/supabase';
import { getMilestoneById, REACTIONS } from '../lib/constants';

export default function PostCard({ post, showAuthor = true }) {
  const { firebaseUser } = useAuth();
  const [reactions, setReactions]   = useState([]);
  const [loading, setLoading]       = useState(false);

  const projectType = post.project_type || post.profiles?.project_type || 'startup';
  const rxDef = REACTIONS[projectType] || REACTIONS.startup;
  const milestone = post.milestone ? getMilestoneById(projectType, post.milestone) : null;
  const author = post.profiles || {};

  useEffect(() => {
    loadReactions();
  }, [post.id]);

  const loadReactions = async () => {
    const { data } = await getReactions(post.id);
    setReactions(data || []);
  };

  const myReaction = reactions.find((r) => r.firebase_uid === firebaseUser?.uid)?.reaction_type;

  const count = (type) => reactions.filter((r) => r.reaction_type === type).length;

  const handleReact = async (type) => {
    if (!firebaseUser || loading) return;
    setLoading(true);
    await upsertReaction({ post_id: post.id, firebase_uid: firebaseUser.uid, reaction_type: type });
    await loadReactions();
    setLoading(false);
  };

  const timeAgo = formatDistanceToNow(new Date(post.created_at), { addSuffix: true });

  return (
    <article className="post-card animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        {showAuthor && (
          <NavLink to={`/u/${author.username}`} className="flex items-center gap-2.5 no-underline group">
            <AvatarSmall profile={author} />
            <div>
              <div className="font-mono text-xs font-medium group-hover:underline"
                style={{ color: 'var(--text)' }}>
                @{author.username}
              </div>
              {author.location && (
                <div className="flex items-center gap-1 font-mono" style={{ color: 'var(--muted)', fontSize: 10 }}>
                  <MapPin size={9} />
                  {author.location}
                </div>
              )}
            </div>
          </NavLink>
        )}
        <div className="flex items-center gap-2 ml-auto flex-shrink-0">
          {milestone && (
            <span className="badge" style={{
              background: projectType === 'startup' ? 'rgba(245,166,35,0.1)' : 'rgba(45,212,191,0.1)',
              color: projectType === 'startup' ? 'var(--startup)' : 'var(--notes)',
              border: `1px solid ${projectType === 'startup' ? 'rgba(245,166,35,0.25)' : 'rgba(45,212,191,0.25)'}`,
            }}>
              {milestone.emoji} {milestone.label}
            </span>
          )}
          <span className={`badge badge-${projectType}`}>
            {projectType === 'startup' ? '🚀 Startup' : '📖 Notes'}
          </span>
        </div>
      </div>

      {/* Title */}
      {post.title && (
        <h3 className="font-display font-semibold mb-2" style={{ fontSize: 16, color: 'var(--text)', lineHeight: 1.3 }}>
          {post.title}
        </h3>
      )}

      {/* Content */}
      <p className="font-body mb-3" style={{ color: 'var(--muted)', fontSize: 17, lineHeight: 1.6 }}>
        {post.content.length > 280 ? post.content.slice(0, 280) + '…' : post.content}
      </p>

      {/* Image */}
      {post.image_url && (
        <img src={post.image_url} alt="post"
          className="w-full rounded-lg mb-3 object-cover"
          style={{ maxHeight: 280, border: '1px solid var(--border)' }} />
      )}

      {/* Footer */}
      <div className="flex items-center justify-between flex-wrap gap-2 mt-2 pt-2"
        style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2">
          {/* Positive reaction */}
          <button
            onClick={() => handleReact(rxDef.positive.id)}
            className={`reaction-btn ${myReaction === rxDef.positive.id
              ? (projectType === 'startup' ? 'active-startup' : 'active-notes')
              : ''
            }`}
            disabled={loading}
          >
            <span>{rxDef.positive.emoji}</span>
            <span>{rxDef.positive.label}</span>
            <span style={{ color: 'var(--muted)' }}>{count(rxDef.positive.id)}</span>
          </button>

          {/* Negative reaction */}
          <button
            onClick={() => handleReact(rxDef.negative.id)}
            className={`reaction-btn ${myReaction === rxDef.negative.id ? 'active-dislike' : ''}`}
            disabled={loading}
          >
            <span>{rxDef.negative.emoji}</span>
            <span>{rxDef.negative.label}</span>
            <span style={{ color: 'var(--muted)' }}>{count(rxDef.negative.id)}</span>
          </button>
        </div>
        <span className="flex items-center gap-1 font-mono" style={{ color: 'var(--muted)', fontSize: 10 }}>
          <Calendar size={9} />
          {timeAgo}
        </span>
      </div>
    </article>
  );
}

function AvatarSmall({ profile }) {
  if (profile?.avatar_url)
    return <img src={profile.avatar_url} alt="avatar" className="avatar" style={{ width: 32, height: 32 }} />;
  return (
    <div className="avatar" style={{ width: 32, height: 32, fontSize: 12 }}>
      {(profile?.display_name || profile?.username || '?')[0]?.toUpperCase()}
    </div>
  );
}
