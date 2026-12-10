-- ShipLogs schema
-- Run this in the Supabase SQL Editor (SQL Editor > New query).
-- Safe to re-run: tables/indexes/policies/triggers are created idempotently.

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
  status text not null default 'active' check (status in ('active', 'completed')),
  created_at timestamptz default now()
);

-- Upgrade older installs that predate the status column.
alter table public.projects
  add column if not exists status text not null default 'active';

-- 3. Daily Ship Logs
create table if not exists public.ship_logs (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references public.projects(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  day_number int not null check (day_number between 1 and 30),
  shipped_summary text not null,
  next_target text not null,
  blocker text,
  resolved_at timestamptz,
  proof_url text,
  created_at timestamptz default now(),
  unique(project_id, day_number)
);

-- Upgrade older installs that predate blocker resolution.
alter table public.ship_logs
  add column if not exists resolved_at timestamptz;

-- Helpful indexes
create index if not exists projects_cohort_slug_idx on public.projects (cohort_slug);
create index if not exists projects_user_id_idx on public.projects (user_id);
create index if not exists projects_status_idx on public.projects (status);
create index if not exists ship_logs_project_id_idx on public.ship_logs (project_id);
create index if not exists ship_logs_created_at_idx on public.ship_logs (created_at desc);
create index if not exists ship_logs_unresolved_blockers_idx
  on public.ship_logs (created_at desc)
  where blocker is not null and resolved_at is null;

-- Keep only one active project per builder. If an older install already has
-- duplicates, mark the most recent one active and the rest completed first.
with ranked as (
  select id, row_number() over (
    partition by user_id order by created_at desc, id desc
  ) as rn
  from public.projects
  where status = 'active'
)
update public.projects p
set status = 'completed'
from ranked r
where p.id = r.id
  and r.rn > 1;

create unique index if not exists one_active_project_per_user
  on public.projects (user_id)
  where status = 'active';

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.ship_logs enable row level security;

-- Public read access for community transparency
drop policy if exists "Public read profiles" on public.profiles;
drop policy if exists "Public read projects" on public.projects;
drop policy if exists "Public read logs" on public.ship_logs;
create policy "Public read profiles" on public.profiles for select using (true);
create policy "Public read projects" on public.projects for select using (true);
create policy "Public read logs" on public.ship_logs for select using (true);

-- Authenticated builders manage only their own rows
drop policy if exists "Users insert own profile" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;
drop policy if exists "Users manage own projects" on public.projects;
drop policy if exists "Users manage own logs" on public.ship_logs;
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
    coalesce(
      nullif(new.raw_user_meta_data ->> 'user_name', ''),
      nullif(new.raw_user_meta_data ->> 'preferred_username', ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'builder-' || left(new.id::text, 8)
    ),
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
