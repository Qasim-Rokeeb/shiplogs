import Link from "next/link";
import { ArrowRight, Github, Rocket, CheckCircle2, GitFork, Database, Globe, Users } from "lucide-react";
import { GITHUB_FORK_URL } from "@/lib/site";

export const metadata = {
  title: "Cohort Playbook — ShipLogs",
  description: "How to fork ShipLogs and run a 30-day builder sprint for your community.",
};

const steps = [
  {
    num: "01",
    title: "Fork & deploy",
    icon: <GitFork size={18} />,
    body: "Fork the ShipLogs repo to your GitHub account and deploy it on Vercel. It takes about 2 minutes.",
    details: [
      "Fork the repository on GitHub (or use it as a template).",
      "Import the repo into Vercel.",
      "Keep the default Next.js build settings.",
      "You'll add environment variables after creating the Supabase project.",
    ],
    code: `# local setup (optional)
git clone https://github.com/YOUR_ORG/shiplogs.git
cd shiplogs
npm install
cp .env.example .env.local`,
  },
  {
    num: "02",
    title: "Create Supabase & run schema",
    icon: <Database size={18} />,
    body: "Create a free Supabase project, run the schema SQL, and enable GitHub OAuth.",
    details: [
      "Create a new project at supabase.com/dashboard.",
      "Open SQL Editor and paste the contents of schema.sql.",
      "Run it once to create profiles, projects, ship_logs, RLS policies, and the profile trigger.",
      "In Authentication > Providers, enable GitHub and add your GitHub OAuth app credentials.",
      "In Authentication > URL Configuration, set Site URL and Redirect URLs to your deployed domain (and http://localhost:3000 for local dev).",
    ],
    code: `-- in Supabase SQL Editor
-- paste and run the contents of schema.sql
-- creates: profiles, projects, ship_logs + RLS + trigger`,
  },
  {
    num: "03",
    title: "Configure env & launch",
    icon: <Globe size={18} />,
    body: "Add your Supabase keys to Vercel, redeploy, and your cohort tracker is live.",
    details: [
      "Copy your Project URL and publishable key (sb_publishable_...) from Project Settings > API Keys.",
      "Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to Vercel.",
      "Set NEXT_PUBLIC_SITE_URL to your production URL (e.g. https://your-cohort.vercel.app).",
      "Redeploy. Sign in with GitHub to confirm the flow works.",
    ],
    code: `NEXT_PUBLIC_SUPABASE_URL=https://YOUR_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key
NEXT_PUBLIC_SITE_URL=https://your-cohort.vercel.app`,
  },
  {
    num: "04",
    title: "Run the 30-day sprint",
    icon: <Users size={18} />,
    body: "Invite builders, pick a cohort tag, and run the sprint with a simple weekly rhythm.",
    details: [
      "Pick a cohort slug (e.g. futa-builders-s1) and share your ShipLogs URL.",
      "Ask every builder to declare one project and one concrete 30-day goal.",
      "Daily: builders post one 60-second ship log per calendar day (what shipped, next target, blocker).",
      "Missing a day is a real miss — day numbers follow the calendar, so there is no backfilling.",
      "Weekly: review the cohort page, clear the \"Needs Unblocking\" list, celebrate shipped demos.",
      "Day 30: demo day. Share the cohort page as proof of work.",
    ],
    code: `Suggested weekly rhythm:
Mon — set weekly target in cohort chat
Daily — each builder logs a ship (60 sec)
Wed — unblock session (clear "Needs Unblocking"; resolve each blocker when fixed)
Fri — demo what shipped this week
Day 30 — public demo day + share cohort link`,
  },
];

export default function PlaybookPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="font-mono text-[11px] tracking-widest text-accent">PLAYBOOK</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">Run a 30-day builder sprint</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            A practical guide for student leads and dev community organizers.
          </p>

          <nav className="mt-6 space-y-1">
            {steps.map((s) => (
              <a
                key={s.num}
                href={`#step-${s.num}`}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-muted transition hover:bg-surface hover:text-ink"
              >
                <span className="font-mono text-xs text-accent">{s.num}</span>
                {s.title}
              </a>
            ))}
            <a
              href="#checklist"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-muted transition hover:bg-surface hover:text-ink"
            >
              <span className="font-mono text-xs text-accent">✓</span>
              Launch checklist
            </a>
          </nav>

          <div className="mt-8 card p-4">
            <p className="font-mono text-[10px] tracking-widest text-ink-muted">STACK</p>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li className="flex items-center gap-2"><span className="text-accent">→</span>Next.js (App Router)</li>
              <li className="flex items-center gap-2"><span className="text-accent">→</span>Supabase Auth + Postgres</li>
              <li className="flex items-center gap-2"><span className="text-accent">→</span>RLS for secure writes</li>
              <li className="flex items-center gap-2"><span className="text-accent">→</span>Vercel deploy</li>
            </ul>
          </div>
        </aside>

        {/* Content */}
        <div className="min-w-0">
          <div className="card p-6 sm:p-8">
            <p className="font-mono text-[11px] tracking-widest text-accent">COHORT PLAYBOOK</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
              Fork it. Launch it. Ship with your community.
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-muted">
              ShipLogs is built so any student leader, campus hub, or dev community can run a
              30-day "Ship with Supabase" sprint without building tooling from scratch. The goal is
              simple: <span className="text-ink">fewer tutorial loops, more shipped projects.</span>
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={GITHUB_FORK_URL} target="_blank" rel="noreferrer" className="btn-primary">
                <Github size={16} /> Fork the repo
              </a>
              <Link href="/" className="btn-secondary">
                See the live feed <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="mt-8 space-y-6">
            {steps.map((step) => (
              <section key={step.num} id={`step-${step.num}`} className="card scroll-mt-24 p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                    {step.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs tracking-widest text-accent">STEP {step.num}</p>
                    <h3 className="mt-1 text-2xl font-semibold tracking-tight text-ink">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.body}</p>

                    <ul className="mt-5 space-y-2.5">
                      {step.details.map((d) => (
                        <li key={d} className="flex gap-3 text-sm leading-relaxed text-[#CFCFCF]">
                          <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-accent" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 overflow-hidden rounded-lg border border-border bg-[#161616]">
                      <div className="flex items-center justify-between border-b border-border px-4 py-2">
                        <span className="font-mono text-[10px] tracking-widest text-ink-muted">EXAMPLE</span>
                        <span className="h-2 w-2 rounded-full bg-accent/70" />
                      </div>
                      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#CFCFCF]">
                        <code>{step.code}</code>
                      </pre>
                    </div>
                  </div>
                </div>
              </section>
            ))}
          </div>

          {/* Checklist */}
          <section id="checklist" className="card mt-6 scroll-mt-24 p-6 sm:p-8">
            <p className="font-mono text-[11px] tracking-widest text-accent">LAUNCH CHECKLIST</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-ink">Before you announce your cohort</h3>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "Supabase schema.sql has been run",
                "GitHub OAuth provider enabled in Supabase",
                "Redirect URLs include your production domain",
                "NEXT_PUBLIC_SUPABASE_URL set in Vercel",
                "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY set in Vercel",
                "Free-tier project is awake (it pauses after 7 days idle)",
                "You signed in and declared a test project",
                "You posted a test ship log",
                "Cohort tag decided and shared with builders",
              ].map((item) => (
                <label key={item} className="flex items-start gap-3 rounded-lg border border-border bg-[#161616] px-4 py-3 text-sm text-[#CFCFCF]">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-accent/40 bg-accent/10">
                    <span className="h-1.5 w-1.5 rounded-sm bg-accent" />
                  </span>
                  {item}
                </label>
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-accent/20 bg-accent-muted p-5">
              <div className="flex items-start gap-3">
                <Rocket size={18} className="mt-0.5 text-accent" />
                <div>
                  <p className="font-medium text-ink">The point is not the tracker. The point is the habit.</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                    ShipLogs works when a community leader makes shipping visible, celebrates proof,
                    and helps blocked builders fast. Keep the sprint small, concrete, and public.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
