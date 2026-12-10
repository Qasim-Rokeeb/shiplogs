import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ProjectWithProfile, ShipLogFeedItem } from "@/lib/types";
import { cohortLabel, dayLabel, formatRelativeDate, cn } from "@/lib/utils";
import { ArrowRight, Flame, Rocket, Users, AlertCircle, CheckCircle2, ExternalLink, GitBranch, ArrowUpRight } from "lucide-react";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return {
    title: `${cohortLabel(slug)} — ShipLogs Cohort`,
    description: `See builders shipping in the ${cohortLabel(slug)} cohort on ShipLogs.`,
  };
}

export default async function CohortPage({ params }: Props) {
  const { slug } = await params;
  if (!slug) notFound();

  const supabase = await createClient();

  const { data: projectsData } = await supabase
    .from("projects")
    .select(
      `
      *,
      profile:profiles(username, full_name, avatar_url),
      ship_logs(*)
    `
    )
    .eq("cohort_slug", slug)
    .order("created_at", { ascending: false });

  // Cohorts are created implicitly by the first project that uses the slug,
  // so an unknown slug is a 404 rather than an empty page.
  if (!projectsData || projectsData.length === 0) notFound();

  const projectIds = ((projectsData as unknown as ProjectWithProfile[]) || []).map((p) => p.id);

  const { data: logsData } = projectIds.length > 0
    ? await supabase
        .from("ship_logs")
        .select(
          `
          *,
          project:projects(title, cohort_slug, supabase_features, repo_url, live_url, start_date),
          profile:profiles(username, full_name, avatar_url)
        `
        )
        .in("project_id", projectIds)
        .order("created_at", { ascending: false })
        .limit(20)
    : { data: [] as unknown[] };

  const projects = ((projectsData as unknown as ProjectWithProfile[]) || []).map((p) => {
    const logs = p.ship_logs || [];
    const daysShipped = logs.length;
    const maxDay = logs.reduce((m, l) => Math.max(m, l.day_number), 0);

    // Streak = consecutive calendar days with a ship, anchored at the most
    // recent log. Day numbers are calendar-anchored, but deriving the streak
    // from real dates keeps it honest even for older/misaligned data.
    const dayKeys = Array.from(
      new Set(logs.map((l) => new Date(l.created_at).toISOString().slice(0, 10)))
    ).sort();
    let streak = 0;
    if (dayKeys.length > 0) {
      streak = 1;
      for (let i = dayKeys.length - 1; i > 0; i -= 1) {
        const curr = new Date(`${dayKeys[i]}T00:00:00Z`).getTime();
        const prev = new Date(`${dayKeys[i - 1]}T00:00:00Z`).getTime();
        if (curr - prev === 86400000) streak += 1;
        else break;
      }
    }
    return { ...p, daysShipped, maxDay, streak };
  });

  const totalBuilders = projects.length;
  const totalShips = projects.reduce((sum, p) => sum + p.daysShipped, 0);
  const completed = projects.filter((p) => p.daysShipped >= 30).length;
  const avgCompletion = totalBuilders > 0 ? Math.round((totalShips / (totalBuilders * 30)) * 100) : 0;

  const recentLogs = (logsData as unknown as ShipLogFeedItem[]) || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <Link href="/" className="text-sm text-ink-muted hover:text-ink transition">← Back to feed</Link>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] tracking-widest text-accent">COHORT</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {cohortLabel(slug)}
            </h1>
            <p className="mt-2 font-mono text-sm text-ink-muted">/{slug}</p>
          </div>
          <Link href="/auth" className="btn-primary self-start">
            Join this cohort <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard icon={<Users size={16} />} label="Active builders" value={totalBuilders} />
        <StatCard icon={<Rocket size={16} />} label="Ships logged" value={totalShips} />
        <StatCard icon={<Flame size={16} />} label="Avg completion" value={`${avgCompletion}%`} />
        <StatCard icon={<CheckIcon />} label="Projects shipped" value={completed} />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Builders */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="font-mono text-[11px] tracking-widest text-accent">BUILDERS</p>
              <h2 className="mt-1 text-xl font-semibold text-ink">Cohort leaderboard</h2>
            </div>
            <span className="text-sm text-ink-muted">{totalBuilders} builder{totalBuilders === 1 ? "" : "s"}</span>
          </div>

          {projects.length === 0 ? (
            <div className="card px-6 py-12 text-center">
              <p className="text-lg font-semibold text-ink">No builders in this cohort yet.</p>
              <p className="mt-2 text-sm text-ink-muted">
                Be the first to declare a project with the <span className="font-mono text-accent">{slug}</span> cohort tag.
              </p>
              <Link href="/auth" className="btn-primary mt-5 inline-flex">
                Start building <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {projects
                .sort((a, b) => b.daysShipped - a.daysShipped || b.streak - a.streak)
                .map((p, index) => {
                  const pct = Math.min(100, Math.round((p.daysShipped / 30) * 100));
                  const username = p.profile?.username || "builder";
                  return (
                    <div key={p.id} className="card p-5">
                      <div className="flex items-start gap-4">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-[#181818] font-mono text-xs text-ink-muted">
                          {index + 1}
                        </div>
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border bg-[#1a1a1a]">
                          {p.profile?.avatar_url ? (
                            <Image
                              src={p.profile.avatar_url}
                              alt={username}
                              width={40}
                              height={40}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-mono text-xs text-ink-muted">
                              {username.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-medium text-ink">{p.profile?.full_name || username}</span>
                            <span className="font-mono text-xs text-ink-muted">@{username}</span>
                          </div>
                          <p className="mt-0.5 text-sm text-ink-muted">
                            building <span className="text-ink">{p.title}</span>
                          </p>

                          <div className="mt-3">
                            <div className="mb-1.5 flex items-center justify-between text-xs">
                              <span className="font-mono text-ink-muted">
                                {p.daysShipped}/30 days shipped
                              </span>
                              <span className="font-mono text-accent">{pct}%</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-[#1a1a1a] border border-border">
                              <div
                                className="h-full rounded-full bg-accent transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span className="pill">
                              <Flame size={11} className="mr-1 text-accent" />
                              {p.streak}-day streak
                            </span>
                            {p.maxDay > 0 && <span className="pill">{dayLabel(p.maxDay)}</span>}
                            {(p.supabase_features || []).slice(0, 3).map((f) => (
                              <span key={f} className="pill">{f}</span>
                            ))}
                            <span className="ml-auto" />
                            {p.repo_url && (
                              <a href={p.repo_url} target="_blank" rel="noreferrer" className="text-ink-muted hover:text-accent transition">
                                <GitBranch size={14} />
                              </a>
                            )}
                            {p.live_url && (
                              <a href={p.live_url} target="_blank" rel="noreferrer" className="text-ink-muted hover:text-accent transition">
                                <ArrowUpRight size={14} />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </section>

        {/* Recent logs */}
        <section>
          <div className="mb-4">
            <p className="font-mono text-[11px] tracking-widest text-accent">RECENT SHIPS</p>
            <h2 className="mt-1 text-xl font-semibold text-ink">Latest from this cohort</h2>
          </div>

          {recentLogs.length === 0 ? (
            <div className="card px-6 py-10 text-center text-sm text-ink-muted">
              No ship logs in this cohort yet.
            </div>
          ) : (
            <div className="space-y-3">
              {recentLogs.map((log) => {
                const profile = log.profile;
                const username = profile?.username || "builder";
                const hasBlocker = !!(log.blocker && log.blocker.trim());
                const isBlocked = hasBlocker && !log.resolved_at;
                return (
                  <div key={log.id} className="card p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full border border-border bg-[#1a1a1a]">
                          {profile?.avatar_url ? (
                            <Image src={profile.avatar_url} alt={username} width={28} height={28} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-mono text-[9px] text-ink-muted">
                              {username.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm">
                            <span className="font-medium text-ink">@{username}</span>
                            <span className="text-ink-muted"> · {log.project?.title}</span>
                          </p>
                          <p className="text-xs text-ink-muted">{formatRelativeDate(log.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {isBlocked && <AlertCircle size={14} className="text-warn" />}
                        {hasBlocker && log.resolved_at && (
                          <CheckCircle2 size={14} className="text-accent/70" />
                        )}
                        <span className="font-mono text-[11px] text-accent">{dayLabel(log.day_number)}</span>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#D4D4D4]">{log.shipped_summary}</p>
                    {hasBlocker && (
                      <p
                        className={cn(
                          "mt-2 text-xs line-clamp-2",
                          log.resolved_at ? "text-accent/60" : "text-warn/90"
                        )}
                      >
                        <span className="font-mono">
                          {log.resolved_at ? "RESOLVED:" : "BLOCKER:"}
                        </span>{" "}
                        {log.blocker}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number | string }) {
  return (
    <div className="card px-4 py-4">
      <div className="flex items-center gap-2 text-ink-muted">
        <span className="text-accent">{icon}</span>
        <span className="text-xs">{label}</span>
      </div>
      <p className="mt-2 font-mono text-2xl font-semibold text-ink">{value}</p>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
