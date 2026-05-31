import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

/* ─── PROFILES ─── */
export const getProfile = async (firebase_uid) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('firebase_uid', firebase_uid)
    .single();
  return { data, error };
};

export const getProfileByUsername = async (username) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single();
  return { data, error };
};

export const createProfile = async (profile) => {
  const { data, error } = await supabase
    .from('profiles')
    .insert([profile])
    .select()
    .single();
  return { data, error };
};

export const updateProfile = async (firebase_uid, updates) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('firebase_uid', firebase_uid)
    .select()
    .single();
  return { data, error };
};

/* ─── POSTS ─── */
export const getPosts = async ({ type, page = 0, limit = 20 }) => {
  let query = supabase
    .from('posts')
    .select('*, profiles(username, display_name, avatar_url, project_type, location)')
    .order('created_at', { ascending: false })
    .range(page * limit, (page + 1) * limit - 1);
  if (type && type !== 'all') query = query.eq('project_type', type);
  return query;
};

export const getTrendingPosts = async ({ type } = {}) => {
  let query = supabase
    .from('posts')
    .select(`
      *,
      profiles(username, display_name, avatar_url, project_type, location),
      reactions(reaction_type)
    `)
    .order('created_at', { ascending: false })
    .limit(50);
  if (type && type !== 'all') query = query.eq('project_type', type);
  const { data, error } = await query;
  if (error) return { data: null, error };
  // Sort by positive reaction count
  const sorted = (data || [])
    .map((p) => ({
      ...p,
      score: (p.reactions || []).filter((r) =>
        ['inspired', 'helpful'].includes(r.reaction_type)
      ).length,
    }))
    .sort((a, b) => b.score - a.score);
  return { data: sorted, error: null };
};

export const getUserPosts = async (firebase_uid) => {
  return supabase
    .from('posts')
    .select('*, profiles(username, display_name, avatar_url, project_type, location)')
    .eq('firebase_uid', firebase_uid)
    .order('created_at', { ascending: false });
};

export const createPost = async (post) => {
  const { data, error } = await supabase
    .from('posts')
    .insert([post])
    .select()
    .single();
  return { data, error };
};

/* ─── REACTIONS ─── */
export const getReactions = async (post_id) => {
  return supabase
    .from('reactions')
    .select('reaction_type, firebase_uid')
    .eq('post_id', post_id);
};

export const upsertReaction = async ({ post_id, firebase_uid, reaction_type }) => {
  // Check if same reaction exists → delete (toggle off)
  const { data: existing } = await supabase
    .from('reactions')
    .select('id, reaction_type')
    .eq('post_id', post_id)
    .eq('firebase_uid', firebase_uid)
    .single();

  if (existing) {
    if (existing.reaction_type === reaction_type) {
      await supabase.from('reactions').delete().eq('id', existing.id);
      return { removed: true };
    }
    await supabase
      .from('reactions')
      .update({ reaction_type })
      .eq('id', existing.id);
    return { updated: true };
  }
  await supabase
    .from('reactions')
    .insert([{ post_id, firebase_uid, reaction_type }]);
  return { added: true };
};

/* ─── MILESTONES ─── */
export const getMilestones = async (firebase_uid) => {
  return supabase
    .from('milestones')
    .select('*')
    .eq('firebase_uid', firebase_uid)
    .order('achieved_at', { ascending: true });
};

export const addMilestone = async (milestone) => {
  const { data, error } = await supabase
    .from('milestones')
    .insert([milestone])
    .select()
    .single();
  return { data, error };
};

export const deleteMilestone = async (id) => {
  return supabase.from('milestones').delete().eq('id', id);
};

/* ─── STORAGE (avatars / post images) ─── */
export const uploadAvatar = async (firebase_uid, file) => {
  const ext = file.name.split('.').pop();
  const path = `avatars/${firebase_uid}.${ext}`;
  const { error } = await supabase.storage
    .from('builtday')
    .upload(path, file, { upsert: true });
  if (error) return { url: null, error };
  const { data } = supabase.storage.from('builtday').getPublicUrl(path);
  return { url: data.publicUrl, error: null };
};

export const uploadPostImage = async (firebase_uid, file) => {
  const ext = file.name.split('.').pop();
  const path = `posts/${firebase_uid}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from('builtday')
    .upload(path, file, { upsert: false });
  if (error) return { url: null, error };
  const { data } = supabase.storage.from('builtday').getPublicUrl(path);
  return { url: data.publicUrl, error: null };
};

/* ─── IP LOCATION ─── */
export const getIPLocation = async () => {
  try {
    const res = await fetch('https://ipapi.co/json/');
    const d = await res.json();
    return {
      city: d.city || '',
      country: d.country_name || '',
      country_code: d.country_code || '',
      label: d.city ? `${d.city}, ${d.country_name}` : d.country_name || '',
    };
  } catch {
    return { city: '', country: '', country_code: '', label: '' };
  }
};
