import React, { useState } from 'react';
import { Plus, Trash2, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { addMilestone, deleteMilestone } from '../lib/supabase';
import { getMilestones } from '../lib/constants';

export default function MilestoneTimeline({ milestones = [], projectType = 'startup', firebaseUid, isOwner, onRefresh }) {
  const [showAdd, setShowAdd] = useState(false);
  const milestoneTypes = getMilestones(projectType);
  const accentColor = projectType === 'startup' ? 'var(--startup)' : 'var(--notes)';

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold" style={{ fontSize: 14, color: 'var(--text)' }}>
          Milestones
        </h3>
        {isOwner && (
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-1 px-3 py-1 rounded-lg font-mono text-xs transition-colors"
            style={{
              color: accentColor,
              background: `${accentColor}15`,
              border: `1px solid ${accentColor}30`,
            }}
          >
            <Plus size={11} />
            Add
          </button>
        )}
      </div>

      {showAdd && (
        <AddMilestoneForm
          projectType={projectType}
          firebaseUid={firebaseUid}
          milestoneTypes={milestoneTypes}
          onDone={() => { setShowAdd(false); onRefresh?.(); }}
          accentColor={accentColor}
        />
      )}

      {milestones.length === 0 ? (
        <p className="font-mono text-xs text-center py-8" style={{ color: 'var(--muted)' }}>
          No milestones yet.{isOwner ? ' Add your first!' : ''}
        </p>
      ) : (
        <div className="relative pl-7">
          {/* Vertical line */}
          <div className="absolute left-2.5 top-2 bottom-0 w-px" style={{ background: 'var(--border)' }} />

          <div className="flex flex-col gap-5">
            {milestones.map((m, i) => {
              const typeDef = milestoneTypes.find((t) => t.id === m.milestone_type);
              return (
                <div key={m.id} className="relative animate-fade-in group" style={{ animationDelay: `${i * 60}ms` }}>
                  {/* Dot */}
                  <div className="absolute -left-7 w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs"
                    style={{
                      background: 'var(--surface)',
                      borderColor: accentColor,
                      top: 2,
                    }}>
                    {typeDef?.emoji || '●'}
                  </div>

                  <div className="pl-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono font-medium text-xs mb-0.5" style={{ color: accentColor }}>
                          {typeDef?.label || m.milestone_type}
                        </div>
                        {m.description && (
                          <p className="font-body" style={{ color: 'var(--text)', fontSize: 16, lineHeight: 1.5 }}>
                            {m.description}
                          </p>
                        )}
                        <div className="flex items-center gap-1 mt-1 font-mono" style={{ color: 'var(--muted)', fontSize: 10 }}>
                          <Calendar size={9} />
                          {format(new Date(m.achieved_at), 'MMM d, yyyy')}
                        </div>
                      </div>
                      {isOwner && (
                        <button
                          onClick={async () => {
                            await deleteMilestone(m.id);
                            toast.success('Removed');
                            onRefresh?.();
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity"
                          style={{ color: 'var(--danger)' }}
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function AddMilestoneForm({ projectType, firebaseUid, milestoneTypes, onDone, accentColor }) {
  const [type, setType]         = useState('');
  const [desc, setDesc]         = useState('');
  const [date, setDate]         = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading]   = useState(false);

  const handleAdd = async () => {
    if (!type) { toast.error('Pick a milestone type.'); return; }
    setLoading(true);
    const { error } = await addMilestone({
      firebase_uid: firebaseUid,
      milestone_type: type,
      description: desc.trim() || null,
      achieved_at: date,
    });
    if (error) { toast.error('Failed to add.'); }
    else { toast.success('Milestone added!'); onDone(); }
    setLoading(false);
  };

  return (
    <div className="mb-5 p-4 rounded-xl" style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
      <select value={type} onChange={(e) => setType(e.target.value)} className="mb-2"
        style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13 }}>
        <option value="">Pick milestone type…</option>
        {milestoneTypes.map((m) => (
          <option key={m.id} value={m.id}>{m.emoji} {m.label}</option>
        ))}
      </select>
      <textarea value={desc} onChange={(e) => setDesc(e.target.value)}
        placeholder="Add a note (optional)" rows={2}
        className="mb-2 resize-none" style={{ fontSize: 16 }} />
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mb-3" style={{ fontSize: 13 }} />
      <div className="flex gap-2">
        <button onClick={onDone}
          className="flex-1 py-2 rounded-lg font-mono text-xs transition-colors"
          style={{ background: 'var(--surface)', color: 'var(--muted)', border: '1px solid var(--border)' }}>
          Cancel
        </button>
        <button onClick={handleAdd} disabled={loading || !type}
          className="flex-1 py-2 rounded-lg font-mono text-xs font-medium transition-opacity disabled:opacity-40"
          style={{ background: accentColor, color: 'var(--bg)' }}>
          {loading ? 'Adding…' : 'Add Milestone'}
        </button>
      </div>
    </div>
  );
}
