-- ================================================================
-- Fiume Magazin – Supabase Database Schema
-- Run this in your Supabase SQL editor to set up the database
-- ================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ────────────────────────────────────────────────────────────
-- USERS TABLE (extends Supabase auth.users)
-- ────────────────────────────────────────────────────────────
create table if not exists public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  name text not null default '',
  bio text not null default '',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Auto-update updated_at
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger users_updated_at
  before update on public.users
  for each row execute function public.update_updated_at();

-- ────────────────────────────────────────────────────────────
-- BOOKMARKS TABLE
-- ────────────────────────────────────────────────────────────
create table if not exists public.bookmarks (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  post_id integer not null,
  created_at timestamptz default now() not null,
  unique(user_id, post_id)
);

create index if not exists bookmarks_user_id_idx on public.bookmarks(user_id);

-- ────────────────────────────────────────────────────────────
-- COMMENTS TABLE
-- ────────────────────────────────────────────────────────────
create table if not exists public.comments (
  id uuid default uuid_generate_v4() primary key,
  post_id integer not null,
  user_id uuid references public.users(id) on delete cascade not null,
  text text not null check (char_length(text) >= 3 and char_length(text) <= 1000),
  approved boolean default false not null,
  created_at timestamptz default now() not null
);

create index if not exists comments_post_id_idx on public.comments(post_id);
create index if not exists comments_approved_idx on public.comments(approved);

-- ────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY (RLS)
-- ────────────────────────────────────────────────────────────

-- USERS: users can read own row, update own row
alter table public.users enable row level security;

create policy "Users can view their own profile"
  on public.users for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.users for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.users for insert
  with check (auth.uid() = id);

-- BOOKMARKS: users manage own bookmarks
alter table public.bookmarks enable row level security;

create policy "Users can view own bookmarks"
  on public.bookmarks for select
  using (auth.uid() = user_id);

create policy "Users can add bookmarks"
  on public.bookmarks for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own bookmarks"
  on public.bookmarks for delete
  using (auth.uid() = user_id);

-- COMMENTS: anyone can read approved comments, logged-in users can write
alter table public.comments enable row level security;

create policy "Anyone can read approved comments"
  on public.comments for select
  using (approved = true);

create policy "Logged-in users can add comments"
  on public.comments for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own comments"
  on public.comments for delete
  using (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- AUTO-CREATE USER PROFILE ON SIGNUP
-- ────────────────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, name, bio)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    ''
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ────────────────────────────────────────────────────────────
-- ADMIN: Comment moderation (run from Supabase dashboard)
-- ────────────────────────────────────────────────────────────
-- To approve a comment:
-- update public.comments set approved = true where id = '<comment-id>';
--
-- To see all pending comments:
-- select c.*, u.name, u.email from public.comments c
-- join public.users u on c.user_id = u.id
-- where c.approved = false order by c.created_at desc;
