-- ShipLogs demo seed data
-- Run AFTER schema.sql in the Supabase SQL Editor.
--
-- These are demo builders/projects/logs so the public feed doesn't look empty
-- before your first real cohort. The profiles are auto-created by the
-- handle_new_user trigger from the auth.users rows below.
--
-- Safe to run once. Re-running uses ON CONFLICT DO NOTHING.
--
-- Want to remove the demo data later?
--   delete from public.ship_logs where project_id in (
--     '10000000-0000-4000-8000-000000000001',
--     '10000000-0000-4000-8000-000000000002',
--     '10000000-0000-4000-8000-000000000003',
--     '10000000-0000-4000-8000-000000000004',
--     '10000000-0000-4000-8000-000000000005',
--     '10000000-0000-4000-8000-000000000006'
--   );
--   delete from public.projects where id in (
--     '10000000-0000-4000-8000-000000000001',
--     '10000000-0000-4000-8000-000000000002',
--     '10000000-0000-4000-8000-000000000003',
--     '10000000-0000-4000-8000-000000000004',
--     '10000000-0000-4000-8000-000000000005',
--     '10000000-0000-4000-8000-000000000006'
--   );
--   delete from public.profiles
--   where id in (select id from auth.users
--                where email like '%@shiplogs.demo');

-- 1. Demo auth users (public profiles only; not meant for login).
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
)
values
  (
    '00000000-0000-0000-0000-000000000000',
    '00000000-0000-4000-8000-000000000001',
    'authenticated', 'authenticated', 'ada@shiplogs.demo', null,
    now(), '{"provider":"email","providers":["email"]}',
    jsonb_build_object('user_name', 'ada_ships', 'full_name', 'Ada Mensah', 'avatar_url', 'https://avatars.githubusercontent.com/u/9919?v=4'),
    now(), now(), '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '00000000-0000-4000-8000-000000000002',
    'authenticated', 'authenticated', 'tunde@shiplogs.demo', null,
    now(), '{"provider":"email","providers":["email"]}',
    jsonb_build_object('user_name', 'tunde_ships', 'full_name', 'Tunde Bello', 'avatar_url', 'https://avatars.githubusercontent.com/u/1?v=4'),
    now(), now(), '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '00000000-0000-4000-8000-000000000003',
    'authenticated', 'authenticated', 'zainab@shiplogs.demo', null,
    now(), '{"provider":"email","providers":["email"]}',
    jsonb_build_object('user_name', 'zainab_ships', 'full_name', 'Zainab Okafor', 'avatar_url', 'https://avatars.githubusercontent.com/u/2?v=4'),
    now(), now(), '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '00000000-0000-4000-8000-000000000004',
    'authenticated', 'authenticated', 'kwame@shiplogs.demo', null,
    now(), '{"provider":"email","providers":["email"]}',
    jsonb_build_object('user_name', 'kwame_ships', 'full_name', 'Kwame Asante', 'avatar_url', 'https://avatars.githubusercontent.com/u/3?v=4'),
    now(), now(), '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '00000000-0000-4000-8000-000000000005',
    'authenticated', 'authenticated', 'fatima@shiplogs.demo', null,
    now(), '{"provider":"email","providers":["email"]}',
    jsonb_build_object('user_name', 'fatima_ships', 'full_name', 'Fatima Yusuf', 'avatar_url', 'https://avatars.githubusercontent.com/u/4?v=4'),
    now(), now(), '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '00000000-0000-4000-8000-000000000006',
    'authenticated', 'authenticated', 'leo@shiplogs.demo', null,
    now(), '{"provider":"email","providers":["email"]}',
    jsonb_build_object('user_name', 'leo_ships', 'full_name', 'Leo Martins', 'avatar_url', 'https://avatars.githubusercontent.com/u/5?v=4'),
    now(), now(), '', '', '', ''
  )
on conflict (id) do nothing;

-- 2. Demo projects
insert into public.projects (
  id, user_id, title, tagline, cohort_slug, supabase_features,
  repo_url, live_url, start_date, status, created_at
)
values
  (
    '10000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-000000000001',
    'CampusQueue',
    'A real-time queue for campus clinics, built with Supabase Realtime.',
    'futa-builders-s1', array['Auth', 'Database', 'Realtime'],
    'https://github.com/ada/campusqueue', 'https://campusqueue.vercel.app',
    current_date - 11, 'active', now() - interval '12 days'
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    '00000000-0000-4000-8000-000000000002',
    'RentSplit',
    'Track shared rent, bills, and who still owes what without spreadsheets.',
    'supabase-30d', array['Auth', 'Database', 'Storage', 'RLS'],
    'https://github.com/tunde/rentsplit', 'https://rentsplit.vercel.app',
    current_date - 8, 'active', now() - interval '9 days'
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    '00000000-0000-4000-8000-000000000003',
    'StudySync',
    'Match students into study groups by course, availability, and goals.',
    'global-30d', array['Auth', 'Database', 'Edge Functions'],
    'https://github.com/zainab/studysync', 'https://studysync.vercel.app',
    current_date - 20, 'active', now() - interval '21 days'
  ),
  (
    '10000000-0000-4000-8000-000000000004',
    '00000000-0000-4000-8000-000000000004',
    'MarketPulse',
    'Daily price tracker for local markets, with a live dashboard.',
    'supabase-30d', array['Auth', 'Database', 'Realtime'],
    'https://github.com/kwame/marketpulse', null,
    current_date - 3, 'active', now() - interval '4 days'
  ),
  (
    '10000000-0000-4000-8000-000000000005',
    '00000000-0000-4000-8000-000000000005',
    'NaijaEats',
    'Find and review street food spots, with photo uploads.',
    'futa-builders-s1', array['Auth', 'Database', 'Storage'],
    'https://github.com/fatima/naijaeats', 'https://naijaeats.vercel.app',
    current_date - 16, 'active', now() - interval '17 days'
  ),
  (
    '10000000-0000-4000-8000-000000000006',
    '00000000-0000-4000-8000-000000000006',
    'IndieStack',
    'A launch checklist and changelog for solo developers shipping fast.',
    'global-30d', array['Auth', 'Database', 'RLS'],
    'https://github.com/leo/indiestack', 'https://indiestack.vercel.app',
    current_date - 26, 'active', now() - interval '27 days'
  )
on conflict (id) do nothing;

-- 3. Demo ship logs
insert into public.ship_logs (
  id, project_id, user_id, day_number, shipped_summary, next_target,
  blocker, proof_url, created_at
)
values
  -- CampusQueue (Day 12)
  (
    '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001',
    9, 'Added role-based access for clinic staff and a basic wait-time estimate.',
    'Build the live queue screen with Realtime updates.',
    null, 'https://github.com/ada/campusqueue/pull/21', now() - interval '3 days'
  ),
  (
    '20000000-0000-4000-8000-000000000002',
    '10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001',
    10, 'Realtime queue updates working — patients now see their position change live.',
    'Add a check-in form with QR code support.',
    null, 'https://github.com/ada/campusqueue/pull/24', now() - interval '2 days'
  ),
  (
    '20000000-0000-4000-8000-000000000003',
    '10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001',
    11, 'Shipped QR check-in and email-free patient tokens.',
    'Polish the staff dashboard and test on mobile.',
    null, 'https://github.com/ada/campusqueue/pull/27', now() - interval '1 day'
  ),
  (
    '20000000-0000-4000-8000-000000000004',
    '10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001',
    12, 'Mobile staff dashboard is live. Queue updates under 300ms on campus wifi.',
    'Load-test with 50 simulated patients.',
    null, 'https://github.com/ada/campusqueue/pull/29', now() - interval '2 hours'
  ),

  -- RentSplit (Day 9)
  (
    '20000000-0000-4000-8000-000000000005',
    '10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002',
    7, 'Household invites and expense splitting are working end to end.',
    'Add receipt uploads to Supabase Storage.',
    null, 'https://github.com/tunde/rentsplit/pull/11', now() - interval '3 days'
  ),
  (
    '20000000-0000-4000-8000-000000000006',
    '10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002',
    8, 'Receipt uploads + thumbnails via Storage policies. RLS verified with two accounts.',
    'Build the settle-up balance calculation.',
    null, 'https://github.com/tunde/rentsplit/pull/14', now() - interval '2 days'
  ),
  (
    '20000000-0000-4000-8000-000000000007',
    '10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002',
    9, 'Settle-up balances work across 3 roommates and partial payments.',
    'Design the empty state and onboarding copy.',
    null, 'https://github.com/tunde/rentsplit/pull/16', now() - interval '5 hours'
  ),

  -- StudySync (Day 21)
  (
    '20000000-0000-4000-8000-000000000008',
    '10000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000003',
    19, 'Matching algorithm now considers course overlap + availability windows.',
    'Add group chat via Supabase Realtime.',
    null, 'https://github.com/zainab/studysync/pull/40', now() - interval '3 days'
  ),
  (
    '20000000-0000-4000-8000-000000000009',
    '10000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000003',
    20, 'Group chat shipped. Messages persist and broadcast correctly.',
    'Add a weekly digest edge function.',
    null, 'https://github.com/zainab/studysync/pull/43', now() - interval '2 days'
  ),
  (
    '20000000-0000-4000-8000-00000000000a',
    '10000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000003',
    21, 'Digest function runs on schedule, but emails are silently dropped in production.',
    'Debug the Edge Function email provider config.',
    'Edge function logs show 202 from the email API, but nothing arrives. Suspect a missing verified sender domain.',
    'https://github.com/zainab/studysync/pull/45', now() - interval '1 hour'
  ),

  -- MarketPulse (Day 4)
  (
    '20000000-0000-4000-8000-00000000000b',
    '10000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000004',
    2, 'Scraper prototype produces clean price rows for 3 markets.',
    'Build the price table and seed historical data.',
    null, null, now() - interval '2 days'
  ),
  (
    '20000000-0000-4000-8000-00000000000c',
    '10000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000004',
    3, 'Price table + RLS in place. 90 days of history imported.',
    'Wire the live dashboard to Realtime.',
    null, null, now() - interval '1 day'
  ),
  (
    '20000000-0000-4000-8000-00000000000d',
    '10000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000004',
    4, 'Dashboard shows live price ticks for tomatoes and yams.',
    'Add price alerts and a simple sparkline chart.',
    null, 'https://github.com/kwame/marketpulse/pull/6', now() - interval '4 hours'
  ),

  -- NaijaEats (Day 17)
  (
    '20000000-0000-4000-8000-00000000000e',
    '10000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000005',
    15, 'Photo uploads compressed client-side and stored in Supabase Storage.',
    'Add review ratings and average score.',
    null, 'https://github.com/fatima/naijaeats/pull/30', now() - interval '2 days'
  ),
  (
    '20000000-0000-4000-8000-00000000000f',
    '10000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000005',
    16, 'Ratings and average score shipped. Reviews are RLS-protected per author.',
    'Add map view with vendor locations.',
    null, 'https://github.com/fatima/naijaeats/pull/33', now() - interval '1 day'
  ),
  (
    '20000000-0000-4000-8000-000000000010',
    '10000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000005',
    17, 'Map view renders vendor pins, but markers disappear after zooming out.',
    'Fix the map marker clustering bug.',
    'Markers vanish below zoom level 6. Likely a clustering library issue with the Supabase viewport query.',
    'https://github.com/fatima/naijaeats/pull/35', now() - interval '30 minutes'
  ),

  -- IndieStack (Day 27)
  (
    '20000000-0000-4000-8000-000000000011',
    '10000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000006',
    24, 'Launch checklist templates and per-project progress tracking.',
    'Add a public changelog page per project.',
    null, 'https://github.com/leo/indiestack/pull/52', now() - interval '3 days'
  ),
  (
    '20000000-0000-4000-8000-000000000012',
    '10000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000006',
    25, 'Public changelog pages shipped with clean shareable URLs.',
    'Add RSS for changelogs.',
    null, 'https://github.com/leo/indiestack/pull/54', now() - interval '2 days'
  ),
  (
    '20000000-0000-4000-8000-000000000013',
    '10000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000006',
    26, 'RSS feeds + Open Graph images for every changelog entry.',
    'Polish onboarding and cut the final build.',
    null, 'https://github.com/leo/indiestack/pull/56', now() - interval '1 day'
  ),
  (
    '20000000-0000-4000-8000-000000000014',
    '10000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000006',
    27, 'Onboarding cut to 3 steps. Load times under 1s on Vercel.',
    'Run a final accessibility pass and prep the launch post.',
    null, 'https://github.com/leo/indiestack/pull/58', now() - interval '3 hours'
  )
on conflict (project_id, day_number) do nothing;

-- 4. One historically resolved blocker, so the UI can show the UNBLOCKED state.
update public.ship_logs
set blocker = 'Realtime channel dropped on tab switch. Fixed by re-subscribing on focus.',
    resolved_at = now() - interval '1 day'
where id = '20000000-0000-4000-8000-00000000000c';

-- 5. Anchor demo history to consecutive calendar days ending today, so the
--    daily model (day N == start_date + N - 1) lines up for every demo project.
with seeded as (
  select id, day_number, max(day_number) over (partition by project_id) as max_day
  from public.ship_logs
  where id::text like '20000000-%'
)
update public.ship_logs s
set created_at = now() - ((seeded.max_day - seeded.day_number) * interval '1 day')
from seeded
where s.id = seeded.id;

update public.projects p
set start_date = sub.aligned
from (
  select distinct on (project_id)
    project_id,
    (created_at::date - (day_number - 1)) as aligned
  from public.ship_logs
  where project_id::text like '10000000-%'
  order by project_id, day_number asc
) sub
where p.id = sub.project_id;

