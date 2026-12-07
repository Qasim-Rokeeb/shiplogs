import Link from "next/link";
import { ArrowRight, Github, Rocket, Users, Flame, BookOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Feed } from "@/components/feed";
import type { ShipLogFeedItem } from "@/lib/types";
import { GITHUB_FORK_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

async function getFeed(): Promise<ShipLogFeedItem[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("ship_logs")
      .select(
        `
        id, project_id, user_id, day_number, shipped_summary, next_target, blocker, proof_url, created_at,
        project:projects(title, cohort_slug, supabase_features, repo_url, live_url, start_date),
        profile:profiles(username, full_name, avatar_url)
      `
      )
      .order("created_at", { ascending: false })
      .limit(60);

    if (error) {
      console.error("Feed fetch error:", error.message);
      return [];
    }

    // Supabase returns joined relations as objects; normalize type.
    return (data as unknown as ShipLogFeedItem[]) || [];
  } catch (e) {
    console.error("Feed fetch failed:", e);
    return [];
  }
}

async function getStats() {
  try {
    const supabase = await createClient();
    const [builders, projects, ships] = await Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("projects").select("id", { count: "exact", head: true }),
      supabase.from("ship_logs").select("id", { count: "exact", head: true }),
    ]);
    return {
      builders: builders.count ?? 0,
      projects: projects.count ?? 0,
      ships: ships.count ?? 0,
    };
  } catch {
    return { builders: 0, projects: 0, ships: 0 };
  }
}

export default async function HomePage() {
  const [feed, stats] = await Promise.all([getFeed(), getStats()]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="dot-grid absolute inset-0 opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-b from-accent/[0.04] via-transparent to-transparent" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="max-w-3xl">
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <span className="pill-accent">OPEN SOURCE</span>
              <span className="pill">NEXT.JS + SUPABASE</span>
              <span className="pill">30-DAY SPRINTS</span>
            </div>

            <h1 className="text-4xl font-semibold tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Turn tutorial watchers into{" "}
              <span className="text-accent">shipped builders</span> in 30 days.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              ShipLogs is a public accountability tracker for builders learning by shipping.
              Declare one project, log daily progress, and give your community a live feed of real
              work — not status-update meetings.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/auth" className="btn-primary">
                Start Your 30-Day Build <ArrowRight size={16} />
              </Link>
              <a
                href={GITHUB_FORK_URL}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                <Github size={16} />
                Clone &amp; Launch Your Cohort
              </a>
            </div>

            <p className="mt-5 font-mono text-xs text-ink-muted">
              <span className="text-accent">$</span> declare project → ship daily → share proof → repeat × 30
            </p>
          </div>

          {/* Stats */}
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat icon={<Users size={16} />} label="Builders" value={stats.builders} />
            <Stat icon={<Rocket size={16} />} label="Projects declared" value={stats.projects} />
            <Stat icon={<Flame size={16} />} label="Ships logged" value={stats.ships} />
            <Stat icon={<BookOpen size={16} />} label="Days per sprint" value={30} />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-b border-border bg-[#101010]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] tracking-widest text-accent">HOW IT WORKS</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Built for execution, not essays.
              </h2>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Step
              num="01"
              title="Declare one project"
              body="Pick one concrete thing to ship in 30 days. Name the stack, set the goal, and commit publicly."
            />
            <Step
              num="02"
              title="Log a 60-second ship"
              body="Every day: what shipped, what's next, any blocker. No long posts. Just proof of work."
            />
            <Step
              num="03"
              title="Build in a cohort"
              body="Community leads see who's shipping and who's stuck. Builders get momentum from the public feed."
            />
          </div>
        </div>
      </section>

      {/* Live Feed */}
      <section id="feed" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[11px] tracking-widest text-accent">LIVE PUBLIC SHIP STREAM</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                See what builders shipped today.
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-ink-muted">
                Real progress from real builders. Filter by today&apos;s ships or surface blockers so
                the community can help.
              </p>
            </div>
            <Link
              href="/auth"
              className="btn-secondary shrink-0 self-start"
            >
              Post your ship <ArrowRight size={15} />
            </Link>
          </div>

          <Feed items={feed} />
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border bg-[#101010]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="card relative overflow-hidden p-8 sm:p-10">
            <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-accent/10 blur-3xl" />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-mono text-[11px] tracking-widest text-accent">RUN YOUR OWN SPRINT</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  Launch a 30-day cohort for your community.
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
                  Fork the repo, connect Supabase, deploy on Vercel. Your student hub or dev
                  community gets a public builder feed in under 5 minutes.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <Link href="/playbook" className="btn-primary">
                  Read the playbook <ArrowRight size={16} />
                </Link>
                <a
                  href={GITHUB_FORK_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                >
                  <Github size={16} /> Fork on GitHub
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface/60 px-4 py-4">
      <div className="flex items-center gap-2 text-ink-muted">
        <span className="text-accent">{icon}</span>
        <span className="text-xs">{label}</span>
      </div>
      <p className="mt-2 font-mono text-2xl font-semibold text-ink">{value}</p>
    </div>
  );
}

function Step({ num, title, body }: { num: string; title: string; body: string }) {
  return (
    <div className="card p-6">
      <p className="font-mono text-xs tracking-widest text-accent">{num}</p>
      <h3 className="mt-3 text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{body}</p>
    </div>
  );
}
