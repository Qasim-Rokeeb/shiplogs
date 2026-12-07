-- ShipLogs schema
-- Run this in the Supabase SQL Editor (SQL Editor > New query).

-- 1. Profiles (synced with GitHub Auth)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  full_name text,
  avatar_url text,
  university_or_hub text,
  created_at timestamptz default now()
);

-- 2. Projects (1 active 30-day build per builder)
create table if not exists public.projects (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  tagline text not null,
  cohort_slug text default 'global-30d' not null,
  supabase_features text[] default '{}',
  repo_url text,
  live_url text,
  start_date date default current_date not null,
  created_at timestamptz default now()
);

-- 3. Daily Ship Logs
create table if not exists public.ship_logs (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references public.projects(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  day_number int not null check (day_number between 1 and 30),
  shipped_summary text not null,
  next_target text not null,
  blocker text,
  proof_url text,
  created_at timestamptz default now(),
  unique(project_id, day_number)
);

-- Helpful indexes
create index if not exists projects_cohort_slug_idx on public.projects (cohort_slug);
create index if not exists projects_user_id_idx on public.projects (user_id);
create index if not exists ship_logs_project_id_idx on public.ship_logs (project_id);
create index if not exists ship_logs_created_at_idx on public.ship_logs (created_at desc);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.ship_logs enable row level security;

-- Public read access for community transparency
create policy "Public read profiles" on public.profiles for select using (true);
create policy "Public read projects" on public.projects for select using (true);
create policy "Public read logs" on public.ship_logs for select using (true);

-- Authenticated builders manage only their own rows
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users manage own projects" on public.projects for all using (auth.uid() = user_id);
create policy "Users manage own logs" on public.ship_logs for all using (auth.uid() = user_id);

-- Auto-create a profile row when a new auth user signs up (GitHub OAuth).
-- This runs as SECURITY DEFINER so it can insert into public.profiles.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'user_name', new.raw_user_meta_data ->> 'preferred_username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update set
    username = excluded.username,
    full_name = excluded.full_name,
    avatar_url = excluded.avatar_url;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
