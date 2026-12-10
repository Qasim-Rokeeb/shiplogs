"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Filter,
  GitBranch,
  MessageSquare,
} from "lucide-react";
import type { ShipLogFeedItem } from "@/lib/types";
import { dayLabel, formatRelativeDate, isToday, cn } from "@/lib/utils";

type FilterKey = "all" | "today" | "blocked";

const TABS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All Ships" },
  { key: "today", label: "Today's Ships" },
  { key: "blocked", label: "Needs Unblocking" },
];

export function Feed({ items }: { items: ShipLogFeedItem[] }) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [stack, setStack] = useState<string | null>(null);

  const stacks = useMemo(
    () =>
      Array.from(
        new Set(items.flatMap((i) => i.project?.supabase_features ?? []))
      ).sort(),
    [items]
  );

  const scoped = useMemo(
    () =>
      stack
        ? items.filter((i) => (i.project?.supabase_features ?? []).includes(stack))
        : items,
    [items, stack]
  );

  const filtered = useMemo(() => {
    if (filter === "today") return scoped.filter((i) => isToday(i.created_at));
    if (filter === "blocked")
      return scoped.filter((i) => i.blocker && i.blocker.trim().length > 0 && !i.resolved_at);
    return scoped;
  }, [scoped, filter]);

  const counts = useMemo(
    () => ({
      all: scoped.length,
      today: scoped.filter((i) => isToday(i.created_at)).length,
      blocked: scoped.filter(
        (i) => i.blocker && i.blocker.trim().length > 0 && !i.resolved_at
      ).length,
    }),
    [scoped]
  );

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="mr-2 inline-flex items-center gap-2 text-sm text-ink-muted">
          <Filter size={14} /> Filter
        </span>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition",
              filter === tab.key
                ? "border-accent/40 bg-accent-muted text-accent"
                : "border-border bg-transparent text-ink-muted hover:bg-surface-hover hover:text-ink"
            )}
          >
            {tab.label}
            <span
              className={cn(
                "rounded-md px-1.5 py-0.5 font-mono text-[10px]",
                filter === tab.key ? "bg-accent/15 text-accent" : "bg-[#1a1a1a] text-ink-muted"
              )}
            >
              {counts[tab.key]}
            </span>
          </button>
        ))}
      </div>

      {stacks.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-[10px] tracking-widest text-ink-muted">STACK</span>
          <button
            onClick={() => setStack(null)}
            className={cn(
              "rounded-md border px-2.5 py-1 font-mono text-[11px] transition",
              stack === null
                ? "border-accent/40 bg-accent-muted text-accent"
                : "border-border bg-transparent text-ink-muted hover:bg-surface-hover hover:text-ink"
            )}
          >
            All
          </button>
          {stacks.map((s) => (
            <button
              key={s}
              onClick={() => setStack(stack === s ? null : s)}
              className={cn(
                "rounded-md border px-2.5 py-1 font-mono text-[11px] transition",
                stack === s
                  ? "border-accent/40 bg-accent-muted text-accent"
                  : "border-border bg-transparent text-ink-muted hover:bg-surface-hover hover:text-ink"
              )}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyFeed filter={filter} stack={stack} />
      ) : (
        <div className="grid gap-4">
          {filtered.map((item) => (
            <FeedCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

function FeedCard({ item }: { item: ShipLogFeedItem }) {
  const project = item.project;
  const profile = item.profile;
  const username = profile?.username || "builder";
  const avatar = profile?.avatar_url;
  const cohort = project?.cohort_slug || "global-30d";
  const hasBlocker = !!(item.blocker && item.blocker.trim());
  const isBlocked = hasBlocker && !item.resolved_at;

  return (
    <article className="card p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border bg-[#1a1a1a]">
            {avatar ? (
              <Image
                src={avatar}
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
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium text-ink">{profile?.full_name || username}</span>
              <span className="font-mono text-xs text-ink-muted">@{username}</span>
              <span className="text-ink-muted">·</span>
              <span className="text-xs text-ink-muted">{formatRelativeDate(item.created_at)}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-sm text-ink-muted">
                building{" "}
                <span className="font-medium text-ink">{project?.title || "Untitled project"}</span>
              </span>
              <Link
                href={`/cohort/${encodeURIComponent(cohort)}`}
                className="pill hover:border-accent/30 hover:text-accent transition"
              >
                {cohort}
              </Link>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-flex items-center rounded-lg border border-accent/30 bg-accent-muted px-3 py-1.5 font-mono text-xs font-medium tracking-wide text-accent">
            {dayLabel(item.day_number)}
          </span>
          {isBlocked && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-warn/30 bg-warn/10 px-2.5 py-1.5 font-mono text-[11px] text-warn" title="This builder flagged a blocker and needs help">
              <AlertCircle size={12} />
              NEEDS UNBLOCK
            </span>
          )}
          {hasBlocker && item.resolved_at && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-accent/25 bg-accent/10 px-2.5 py-1.5 font-mono text-[11px] text-accent" title={`Blocker resolved ${formatRelativeDate(item.resolved_at)}`}>
              <CheckCircle2 size={12} />
              UNBLOCKED
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-3 pl-0 sm:pl-[52px]">
        <div>
          <p className="mb-1 font-mono text-[10px] tracking-widest text-ink-muted">SHIPPED</p>
          <p className="text-sm leading-relaxed text-[#D4D4D4]">{item.shipped_summary}</p>
        </div>

        <div>
          <p className="mb-1 font-mono text-[10px] tracking-widest text-ink-muted">NEXT 24H</p>
          <p className="text-sm leading-relaxed text-ink-muted">{item.next_target}</p>
        </div>

        {hasBlocker && (
          <div
            className={cn(
              "rounded-lg border px-3 py-2.5",
              item.resolved_at
                ? "border-accent/20 bg-accent/[0.06]"
                : "border-warn/20 bg-warn/[0.06]"
            )}
          >
            <p
              className={cn(
                "mb-1 font-mono text-[10px] tracking-widest",
                item.resolved_at ? "text-accent" : "text-warn"
              )}
            >
              {item.resolved_at ? "BLOCKER RESOLVED" : "BLOCKER"}
            </p>
            <p
              className={cn(
                "text-sm leading-relaxed",
                item.resolved_at ? "text-[#9FD9BE]" : "text-[#E8C97A]"
              )}
            >
              {item.blocker}
            </p>
            <p
              className={cn(
                "mt-1.5 text-xs",
                item.resolved_at ? "text-accent/60" : "text-warn/60"
              )}
            >
              {item.resolved_at
                ? `Cleared ${formatRelativeDate(item.resolved_at)} — back to shipping.`
                : "Needs unblocking — peers and community leads, jump in."}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {(project?.supabase_features || []).map((feature) => (
            <span key={feature} className="pill">
              {feature}
            </span>
          ))}

          <span className="ml-auto" />

          {item.proof_url && (
            <a
              href={item.proof_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-ink-muted transition hover:text-accent"
            >
              <ExternalLink size={13} /> Proof
            </a>
          )}
          {project?.repo_url && (
            <a
              href={project.repo_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-ink-muted transition hover:text-accent"
            >
              <GitBranch size={13} /> Repo
            </a>
          )}
          {project?.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-ink-muted transition hover:text-accent"
            >
              <ArrowUpRight size={13} /> Live
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function EmptyFeed({ filter, stack }: { filter: FilterKey; stack?: string | null }) {
  const messages: Record<FilterKey, { title: string; body: string }> = {
    all: {
      title: "No ships yet",
      body: "Be the first builder to declare a project and log a ship. The public feed starts with you.",
    },
    today: {
      title: "No ships today yet",
      body: "Nobody has logged a ship today. Be the one who shows up.",
    },
    blocked: {
      title: "No blockers right now",
      body: "No builders are flagged as blocked. That's a good sign — or a quiet one.",
    },
  };
  const m = stack
    ? {
        title: `No ${stack} ships here`,
        body: "Nobody has shipped with this stack under the current filters. Try another stack or clear the filter.",
      }
    : messages[filter];
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-[#181818] text-ink-muted">
        {filter === "blocked" ? <AlertCircle size={20} /> : filter === "today" ? <Calendar size={20} /> : <MessageSquare size={20} />}
      </div>
      <h3 className="text-lg font-semibold text-ink">{m.title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">{m.body}</p>
      <Link href="/auth" className="btn-primary mt-6">
        Start building <ArrowUpRight size={15} />
      </Link>
    </div>
  );
}
