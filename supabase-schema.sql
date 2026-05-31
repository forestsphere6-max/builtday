-- ═══════════════════════════════════════════════
--  Builtday · Supabase Schema
--  Run this in: Supabase Dashboard → SQL Editor
-- ═══════════════════════════════════════════════

-- ── Profiles ──────────────────────────────────────
create table if not exists profiles (
  id            uuid        default gen_random_uuid() primary key,
  firebase_uid  text        unique not null,
  username      text        unique not null,
  display_name  text,
  bio           text,
  avatar_url    text,
  project_type  text        check (project_type in ('startup', 'notes')),
  location      text,
  created_at    timestamptz default now()
);

-- ── Posts ─────────────────────────────────────────
create table if not exists posts (
  id            uuid        default gen_random_uuid() primary key,
  firebase_uid  text        not null references profiles(firebase_uid) on delete cascade,
  title         text,
  content       text        not null,
  project_type  text        not null check (project_type in ('startup', 'notes')),
  milestone     text,
  image_url     text,
  created_at    timestamptz default now()
);

-- ── Reactions ─────────────────────────────────────
-- reaction_type: 'inspired' | 'common' (startup)
--                'helpful'  | 'simple' (notes)
create table if not exists reactions (
  id            uuid        default gen_random_uuid() primary key,
  post_id       uuid        not null references posts(id) on delete cascade,
  firebase_uid  text        not null,
  reaction_type text        not null
                            check (reaction_type in ('inspired','common','helpful','simple')),
  created_at    timestamptz default now(),
  unique (post_id, firebase_uid)
);

-- ── Milestones ────────────────────────────────────
create table if not exists milestones (
  id             uuid   default gen_random_uuid() primary key,
  firebase_uid   text   not null references profiles(firebase_uid) on delete cascade,
  milestone_type text   not null,
  description    text,
  achieved_at    date   not null,
  created_at     timestamptz default now()
);

-- ── Indexes ───────────────────────────────────────
create index if not exists idx_posts_firebase_uid    on posts(firebase_uid);
create index if not exists idx_posts_project_type    on posts(project_type);
create index if not exists idx_posts_created_at      on posts(created_at desc);
create index if not exists idx_reactions_post_id     on reactions(post_id);
create index if not exists idx_milestones_firebase   on milestones(firebase_uid);
create index if not exists idx_milestones_achieved   on milestones(achieved_at asc);

-- ── Storage Bucket ────────────────────────────────
-- Run in Supabase Dashboard → Storage → New Bucket
-- Name: builtday  |  Public: true
-- Or uncomment these lines if using the SQL API:
-- insert into storage.buckets (id, name, public)
--   values ('builtday', 'builtday', true)
--   on conflict do nothing;

-- ── Row Level Security (RLS) ──────────────────────
-- Since we use Firebase Auth (not Supabase Auth), we
-- open up reads publicly and restrict writes by matching
-- firebase_uid via a custom header or app-level checks.
-- For MVP / quick deploy: disable RLS (below).
-- For production: implement a Firebase JWT verifier.

alter table profiles   disable row level security;
alter table posts      disable row level security;
alter table reactions  disable row level security;
alter table milestones disable row level security;

-- ── Sample milestone types reference ──────────────
-- STARTUP: idea, mvp, launched, first_user, 10_users,
--          100_users, revenue, 1k_users, fire_sale,
--          press, award, partnership, pivoted, acquired, shutdown
-- NOTES:   started, first_project, stuck, breakthrough,
--          course_done, certificate, taught, published,
--          hired, mentoring, streak_30, streak_100
