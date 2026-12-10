-- ShipLogs migration 002 — daily sprints + blocker resolution
--
-- Run this once in the Supabase SQL Editor on an existing install.
-- Safe to re-run: every statement is idempotent.
--
-- What it does:
--   1. Adds ship_logs.resolved_at so a blocker can be marked resolved
--      (and the "Needs Unblocking" feed stops showing it).
--   2. Adds a partial index for unresolved blockers.
--   3. Realigns active projects' start_date to their first log, so
--      "day N" lands on a real calendar date under the new daily model.

-- 1. Blocker resolution
alter table public.ship_logs
  add column if not exists resolved_at timestamptz;

-- 2. Fast lookup of open blockers
create index if not exists ship_logs_unresolved_blockers_idx
  on public.ship_logs (created_at desc)
  where blocker is not null and resolved_at is null;

-- 3. Align sprint start dates with the first ship log.
-- Day 1 must be the project's start_date under the calendar-day model.
-- Without this, an existing sprint can look days ahead/behind.
with earliest as (
  select distinct on (project_id)
    project_id,
    (created_at::date - (day_number - 1)) as aligned_start
  from public.ship_logs
  order by project_id, day_number asc
)
update public.projects p
set start_date = e.aligned_start
from earliest e
where p.id = e.project_id
  and p.status = 'active'
  and p.start_date is distinct from e.aligned_start;

-- Verify (optional): should return the partial unique index and the column.
-- select column_name from information_schema.columns
--   where table_schema = 'public' and table_name = 'ship_logs' and column_name = 'resolved_at';
-- select indexname from pg_indexes
--   where schemaname = 'public' and indexname = 'ship_logs_unresolved_blockers_idx';
