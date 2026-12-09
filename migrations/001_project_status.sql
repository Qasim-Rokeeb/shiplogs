-- Migration 001: single active project guard + status
-- Run this once in the Supabase SQL Editor if you already ran an older schema.sql.

alter table public.projects
  add column if not exists status text not null default 'active'
  check (status in ('active', 'completed'));

create index if not exists projects_status_idx on public.projects (status);

-- If duplicates exist, keep the most recent active project per builder.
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
