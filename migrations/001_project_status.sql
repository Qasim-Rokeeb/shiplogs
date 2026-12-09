-- Migration 001: single active project guard + status
-- Run this once in the Supabase SQL Editor if you already ran an older schema.sql.

alter table public.projects
  add column if not exists status text not null default 'active'
  check (status in ('active', 'completed'));

create index if not exists projects_status_idx on public.projects (status);

-- If duplicates exist, keep the most recent active project per builder.
update public.projects p
set status = 'completed'
where p.status = 'active'
  and exists (
    select 1
    from public.projects p2
    where p2.user_id = p.user_id
      and p2.status = 'active'
      and p2.created_at > p.created_at
  );

create unique index if not exists one_active_project_per_user
  on public.projects (user_id)
  where status = 'active';
