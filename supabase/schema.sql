-- DAM AI Classroom cloud foundation
-- Run this complete file in Supabase Dashboard > SQL Editor.
-- All learner rows are isolated by authenticated user ID with Row Level Security.

create table if not exists public.learner_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  first_name text not null default '',
  last_name text not null default '',
  age integer check (age is null or (age between 5 and 120)),
  phone text,
  country text,
  state text,
  city text,
  address text,
  course text,
  language text not null default 'en',
  level text not null default 'Beginner',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.learner_sync (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.learner_profiles enable row level security;
alter table public.learner_sync enable row level security;

drop policy if exists "Learners can read their own profile" on public.learner_profiles;
create policy "Learners can read their own profile" on public.learner_profiles
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Learners can create their own profile" on public.learner_profiles;
create policy "Learners can create their own profile" on public.learner_profiles
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Learners can update their own profile" on public.learner_profiles;
create policy "Learners can update their own profile" on public.learner_profiles
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Learners can delete their own profile" on public.learner_profiles;
create policy "Learners can delete their own profile" on public.learner_profiles
  for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Learners can read their own sync data" on public.learner_sync;
create policy "Learners can read their own sync data" on public.learner_sync
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Learners can create their own sync data" on public.learner_sync;
create policy "Learners can create their own sync data" on public.learner_sync
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Learners can update their own sync data" on public.learner_sync;
create policy "Learners can update their own sync data" on public.learner_sync
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Learners can delete their own sync data" on public.learner_sync;
create policy "Learners can delete their own sync data" on public.learner_sync
  for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on public.learner_profiles to authenticated;
grant select, insert, update, delete on public.learner_sync to authenticated;
