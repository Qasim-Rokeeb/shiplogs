# ShipLogs

**Turn tutorial watchers into shipped builders in 30 days.**

ShipLogs is an open-source 30-day builder accountability and cohort tracker built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase** (Auth + Postgres + RLS).

It gives student leaders and dev communities a simple public system for running "Ship with Supabase" sprints: builders declare one project, log daily ships, and community leads can see who's shipping and who's blocked.

## Features

- **Live public ship feed** (`/`) — latest builder logs with filters: All Ships, Today, Needs Unblocking, plus a stack filter
- **GitHub OAuth** (`/auth`) — one-click sign-in via Supabase Auth, profile auto-created from GitHub metadata
- **Project declaration** (`/dashboard/setup`) — one concrete 30-day project per builder with cohort tag + Supabase stack pills
- **Project editing** (`/dashboard/project/edit`) — fix the goal, stack, cohort tag, or links
- **Daily ship composer** (`/dashboard`) — one log per calendar day (what shipped, next target, blocker) + 30-day heatmap + copy X/LinkedIn update
- **Calendar-anchored 30-day sprints** — day 1 is the project's start date, so "day 12" is a real date; missed days are marked and can't be backfilled
- **Blocker resolution** — the author can mark a blocker resolved, which clears it from the "Needs Unblocking" feed and keeps the history visible as `UNBLOCKED`
- **Log edit/delete** — fix a typo or remove a mistaken blocker right after posting
- **Sprint completion flow** — when the 30 calendar days end, the project archives and the next build unlocks
- **Cohort leaderboard** (`/cohort/[slug]`) — active builders, completion bars, calendar streaks, recent logs; unknown cohorts 404
- **Cohort playbook** (`/playbook`) — fork-and-run guide for community organizers
- **Social previews** — generated Open Graph / Twitter image and SVG favicon out of the box

## Tech stack

- [Next.js 15](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)
- [Supabase](https://supabase.com/) — Auth (GitHub OAuth), Postgres, Row Level Security

## Quick start (under 5 minutes)

### 1. Clone and install

```bash
git clone https://github.com/Qasim-Rokeeb/shiplogs.git
cd shiplogs
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and create a new project (free tier is fine).
2. Open **SQL Editor** and run the contents of [`schema.sql`](./schema.sql).
   - This creates `profiles`, `projects`, `ship_logs`, RLS policies, indexes, and a trigger that auto-creates profiles on GitHub sign-in.
   - It also enforces **one active project per builder** at the database level.
3. Optional: run [`seed.sql`](./seed.sql) to load 6 demo builders, projects, and logs so the feed isn't empty.
   - Upgrade an older install instead? Run [`migrations/001_project_status.sql`](./migrations/001_project_status.sql) then [`migrations/002_daily_sprint_and_blocker_resolution.sql`](./migrations/002_daily_sprint_and_blocker_resolution.sql).
   - `seed.sql` is safe to re-run: it re-anchors demo history to consecutive days ending today.

### 3. Enable GitHub OAuth

1. In Supabase: **Authentication → Providers → GitHub** → Enable.
2. Create a GitHub OAuth App:
   - GitHub → Settings → Developer settings → OAuth Apps → **New OAuth App**
   - **Homepage URL:** `http://localhost:3000` (or your production URL)
   - **Authorization callback URL:** `https://<YOUR_PROJECT_REF>.supabase.co/auth/v1/callback`
3. Copy the GitHub **Client ID** and **Client Secret** into the Supabase GitHub provider settings.
4. In Supabase: **Authentication → URL Configuration**
   - **Site URL:** `http://localhost:3000` (for local dev)
   - **Redirect URLs:** add `http://localhost:3000/auth/callback` and your production callback URL (e.g. `https://your-app.vercel.app/auth/callback`)

### 4. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_GITHUB_REPO_URL=https://github.com/Qasim-Rokeeb/shiplogs
```

Find the URL and **publishable** key in Supabase: **Project Settings → API Keys**. The key starts with `sb_publishable_`.

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push the repo to GitHub.
2. Import it in [Vercel](https://vercel.com/new).
3. Add the environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your production URL, e.g. `https://shiplogs.vercel.app`)
   - `NEXT_PUBLIC_GITHUB_REPO_URL` (e.g. `https://github.com/Qasim-Rokeeb/shiplogs`)
4. Deploy.
5. Update Supabase Auth URL configuration with your production URL + `/auth/callback`.

> **Free-tier note:** Supabase free projects pause after 7 days of inactivity. Before sharing a pitch/demo link, sign in or post a ship log to wake the project up (the first request can take a few seconds).

## Keep the free-tier project awake

This repo ships with [`.github/workflows/keepalive.yml`](./.github/workflows/keepalive.yml), which pings a public Supabase REST endpoint once a day so the project never hits the 7-day pause.

1. Go to **GitHub → your repo → Settings → Secrets and variables → Actions**.
2. Add two **repository secrets**:
   - `SUPABASE_URL` — `https://<your-ref>.supabase.co`
   - `SUPABASE_PUBLISHABLE_KEY` — your `sb_publishable_...` key (safe to use in Actions; it's the same key the browser gets)
3. The workflow runs daily at **06:00 UTC**. To test it now, open **Actions → Supabase keepalive → Run workflow**.
4. A green run with `Supabase responded OK` means the project is awake.

Scheduled workflows only run on the **default branch**, so make sure the file is pushed to `master`.

## How the 30 days work

A sprint is anchored to **real calendar days**, not to how many times you happened to log:

| | |
|---|---|
| **Day 1** | the project's `start_date` |
| **Day N** | `start_date + (N - 1)` days |
| **Today's log** | only today's day number can be logged, once |
| **Missed day** | stays missed — no backfilling |
| **Streak** | consecutive calendar days with a ship (today gets a grace period until midnight) |
| **Sprint end** | 30 calendar days after day 1; then "Start next build" archives the project |

This is deliberate: an accountability sprint that lets you log 30 times on the last Thursday is a to-do list, not a habit. The heatmap marks each tile as **Shipped / Today / Missed / Upcoming**, and missed days are counted on the dashboard.

If you need to reset a test sprint, set a new start date and clear its logs:

```sql
update public.projects set start_date = current_date where id = '<project-id>';
delete from public.ship_logs where project_id = '<project-id>';
```

## Database schema

The full schema is in [`schema.sql`](./schema.sql). Core tables:

- **`profiles`** — synced from GitHub Auth (username, name, avatar)
- **`projects`** — one active 30-day build per builder (title, tagline, cohort, stack, links, `status`)
- **`ship_logs`** — daily logs (day 1-30, shipped summary, next target, blocker, proof link)

RLS is enabled on all tables:
- Public read access for community transparency
- Authenticated users can only insert/update their own rows
- A partial unique index (`one_active_project_per_user`) prevents duplicate active projects

## Project structure

```text
src/
  app/
    page.tsx                 # Landing + live public feed
    auth/
      page.tsx               # GitHub sign-in
      callback/route.ts      # OAuth callback
    dashboard/
      page.tsx               # 30-day heatmap + daily ship composer
      setup/page.tsx         # Project declaration / onboarding
    cohort/[slug]/page.tsx   # Cohort leaderboard + recent logs
    playbook/page.tsx        # Fork-and-run guide for community leads
  components/                # UI components
  lib/
    supabase/                # Supabase client (browser/server/middleware)
    types.ts                 # Shared types
    utils.ts                 # Helpers
schema.sql                   # Database schema + RLS + trigger
```

## Running a cohort (the playbook)

1. **Fork & deploy** — fork this repo, deploy on Vercel.
2. **Set up Supabase** — run `schema.sql`, enable GitHub OAuth.
3. **Configure env vars** — add Supabase URL + publishable key to Vercel.
4. **Run the sprint** — share your URL, pick a cohort slug, ask builders to declare a project and ship daily.

See the in-app guide at `/playbook` for the full checklist.

## Customization

- **Branding:** update colors in `tailwind.config.ts` and copy in `src/app/page.tsx`.
- **Cohort tag:** builders enter a cohort slug during setup; share a link like `/cohort/your-cohort-name`.
- **GitHub link:** update the "Clone & Launch Your Cohort" / fork links to point to your repo.

## License

MIT — fork it, run it, and help builders ship.
