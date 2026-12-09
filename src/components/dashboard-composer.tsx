"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Project, ShipLog } from "@/lib/types";
import { dayLabel, cn } from "@/lib/utils";
import {
  AlertCircle,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Flame,
  GitBranch,
  Loader2,
  Pencil,
  Rocket,
  Share2,
  Trash2,
  X,
} from "lucide-react";

export function DashboardComposer({
  project,
  logs,
  username,
}: {
  project: Project;
  logs: ShipLog[];
  username: string;
}) {
  const router = useRouter();
  const [extraLoggedDays, setExtraLoggedDays] = useState<number[]>([]);

  const loggedDays = useMemo(() => {
    const s = new Set(logs.map((l) => l.day_number));
    for (const d of extraLoggedDays) s.add(d);
    return s;
  }, [logs, extraLoggedDays]);

  const allDays = useMemo(() => {
    const s = new Set<number>(logs.map((l) => l.day_number));
    for (const d of extraLoggedDays) s.add(d);
    return Array.from(s).sort((a, b) => a - b);
  }, [logs, extraLoggedDays]);

  const nextDay = useMemo(() => {
    const max = allDays.reduce((m, d) => Math.max(m, d), 0);
    return Math.min(max + 1, 31); // 31 means all done
  }, [allDays]);

  const isComplete = allDays.length >= 30;
  const streak = useMemo(() => {
    const days = allDays;
    if (days.length === 0) return 0;
    let s = 1;
    for (let i = days.length - 1; i > 0; i--) {
      if (days[i] - days[i - 1] === 1) s++;
      else break;
    }
    return s;
  }, [allDays]);

  const [shippedSummary, setShippedSummary] = useState("");
  const [nextTarget, setNextTarget] = useState("");
  const [blocker, setBlocker] = useState("");
  const [hasBlocker, setHasBlocker] = useState(false);
  const [proofUrl, setProofUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<"x" | "linkedin" | null>(null);
  const [justShipped, setJustShipped] = useState<number | null>(null);
  const [lastShare, setLastShare] = useState<{ day: number; shipped: string; next: string } | null>(null);

  // Log editing / deletion
  const [editingLog, setEditingLog] = useState<ShipLog | null>(null);
  const [editSummary, setEditSummary] = useState("");
  const [editNext, setEditNext] = useState("");
  const [editBlocker, setEditBlocker] = useState("");
  const [editHasBlocker, setEditHasBlocker] = useState(false);
  const [editProof, setEditProof] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [startingNext, setStartingNext] = useState(false);

  const latestLog = logs[logs.length - 1];
  const activeDay = isComplete ? 30 : nextDay <= 30 ? nextDay : 30;

  const shareText = useMemo(() => {
    const source =
      lastShare ||
      (latestLog
        ? { day: latestLog.day_number, shipped: latestLog.shipped_summary, next: latestLog.next_target }
        : null);
    const day = source?.day ?? (justShipped || (nextDay <= 30 ? nextDay : 30));
    const shipped = source?.shipped || shippedSummary || "something real";
    const next = source?.next || nextTarget || "keep shipping";
    return `Day ${String(day).padStart(2, "0")}/30 building ${project.title} with @supabase\n\nShipped: ${shipped}\nNext: ${next}\n\n#buildinpublic #supabase #shiplogs`;
  }, [latestLog, lastShare, justShipped, nextDay, project.title, shippedSummary, nextTarget]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setError("You must be signed in.");
        setLoading(false);
        return;
      }

      const dayNumber = nextDay;
      if (loggedDays.has(dayNumber)) {
        setError(`Day ${dayNumber} is already logged.`);
        setLoading(false);
        return;
      }

      const { error: insertError } = await supabase.from("ship_logs").insert({
        project_id: project.id,
        user_id: user.id,
        day_number: dayNumber,
        shipped_summary: shippedSummary.trim(),
        next_target: nextTarget.trim(),
        blocker: hasBlocker && blocker.trim() ? blocker.trim() : null,
        proof_url: proofUrl.trim() || null,
      });

      if (insertError) {
        setError(insertError.message);
        setLoading(false);
        return;
      }

      setLastShare({ day: dayNumber, shipped: shippedSummary.trim(), next: nextTarget.trim() });
      setJustShipped(dayNumber);
      setExtraLoggedDays((prev) => [...prev, dayNumber]);
      setShippedSummary("");
      setNextTarget("");
      setBlocker("");
      setHasBlocker(false);
      setProofUrl("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function copyShare(kind: "x" | "linkedin") {
    const text =
      kind === "linkedin"
        ? shareText.replace("#buildinpublic #supabase #shiplogs", "#BuildInPublic #Supabase #ShipLogs")
        : shareText;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // fallback
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(kind);
      setTimeout(() => setCopied(null), 2000);
    }
  }

  function beginEdit(log: ShipLog) {
    setEditingLog(log);
    setEditSummary(log.shipped_summary);
    setEditNext(log.next_target);
    setEditBlocker(log.blocker ?? "");
    setEditHasBlocker(Boolean(log.blocker && log.blocker.trim()));
    setEditProof(log.proof_url ?? "");
    setError(null);
  }

  function cancelEdit() {
    setEditingLog(null);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingLog) return;
    if (!editSummary.trim() || !editNext.trim()) {
      setError("Shipped summary and next target are required.");
      return;
    }

    setSavingEdit(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("ship_logs")
        .update({
          shipped_summary: editSummary.trim().slice(0, 280),
          next_target: editNext.trim(),
          blocker: editHasBlocker && editBlocker.trim() ? editBlocker.trim() : null,
          proof_url: editProof.trim() || null,
        })
        .eq("id", editingLog.id);

      if (updateError) {
        setError(updateError.message);
        return;
      }

      setEditingLog(null);
      setLastShare({
        day: editingLog.day_number,
        shipped: editSummary.trim().slice(0, 280),
        next: editNext.trim(),
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the log.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function deleteLog(log: ShipLog) {
    if (!window.confirm(`Delete your Day ${log.day_number} ship log? This can't be undone.`)) {
      return;
    }

    setDeletingId(log.id);
    setError(null);

    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("ship_logs")
        .delete()
        .eq("id", log.id);

      if (deleteError) {
        setError(deleteError.message);
        return;
      }

      setExtraLoggedDays((prev) => prev.filter((d) => d !== log.day_number));
      if (editingLog?.id === log.id) setEditingLog(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the log.");
    } finally {
      setDeletingId(null);
    }
  }

  async function startNextBuild() {
    setStartingNext(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("projects")
        .update({ status: "completed" })
        .eq("id", project.id);

      if (updateError) {
        setError(updateError.message);
        return;
      }

      router.push("/dashboard/setup");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete the project.");
    } finally {
      setStartingNext(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="font-mono text-[11px] tracking-widest text-accent">BUILDER DASHBOARD</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">{project.title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted">{project.tagline}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link href={`/cohort/${encodeURIComponent(project.cohort_slug)}`} className="pill-accent">
              {project.cohort_slug}
            </Link>
            {(project.supabase_features || []).map((f) => (
              <span key={f} className="pill">{f}</span>
            ))}
            <Link
              href="/dashboard/project/edit"
              className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-accent transition"
            >
              <Pencil size={12} /> Edit project
            </Link>
            {project.repo_url && (
              <a href={project.repo_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-accent transition ml-1">
                <GitBranch size={13} /> Repo
              </a>
            )}
            {project.live_url && (
              <a href={project.live_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-accent transition">
                <ExternalLink size={13} /> Live
              </a>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <div className="card px-4 py-3 min-w-[110px]">
            <p className="font-mono text-[10px] tracking-widest text-ink-muted">CURRENT DAY</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-accent">
              {String(Math.min(activeDay, 30)).padStart(2, "0")}
              <span className="text-ink-muted text-base">/30</span>
            </p>
          </div>
          <div className="card px-4 py-3 min-w-[110px]">
            <p className="font-mono text-[10px] tracking-widest text-ink-muted">STREAK</p>
            <p className="mt-1 flex items-center gap-2 font-mono text-2xl font-semibold text-ink">
              {streak}
              <Flame size={18} className={streak > 0 ? "text-accent" : "text-ink-muted"} />
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Composer */}
        <div className="card p-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] tracking-widest text-accent">DAILY SHIP LOG</p>
              <h2 className="mt-1 text-xl font-semibold text-ink">
                {isComplete ? "30 days shipped 🎉" : `Log ${dayLabel(nextDay)}`}
              </h2>
            </div>
            <span className="pill-accent">{logs.length}/30 shipped</span>
          </div>

          {isComplete ? (
            <div className="rounded-xl border border-accent/20 bg-accent-muted px-5 py-8 text-center">
              <p className="font-mono text-sm text-accent">SPRINT COMPLETE</p>
              <h3 className="mt-2 text-2xl font-semibold text-ink">You shipped for 30 days.</h3>
              <p className="mt-2 text-sm text-ink-muted">
                That&apos;s the whole game. Share your journey and start the next build.
              </p>
              <button
                onClick={startNextBuild}
                disabled={startingNext}
                className="btn-primary mt-5"
              >
                {startingNext ? <Loader2 size={16} className="animate-spin" /> : <Rocket size={16} />}
                {startingNext ? "Closing sprint..." : "Start next 30-day build"}
              </button>
              {error && (
                <p className="mt-3 text-sm text-red-300">{error}</p>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="shipped" className="label mb-0">
                    What shipped today? <span className="text-accent">*</span>
                  </label>
                  <span className={cn("font-mono text-[11px]", shippedSummary.length > 260 ? "text-warn" : "text-ink-muted")}>
                    {shippedSummary.length}/280
                  </span>
                </div>
                <textarea
                  id="shipped"
                  className="input min-h-[96px] resize-y"
                  placeholder="Shipped GitHub OAuth + profile creation. Users can now sign in and land on the dashboard."
                  value={shippedSummary}
                  onChange={(e) => setShippedSummary(e.target.value.slice(0, 280))}
                  required
                  maxLength={280}
                />
              </div>

              <div>
                <label htmlFor="proof" className="label">Proof link (PR / commit / screenshot)</label>
                <input
                  id="proof"
                  className="input"
                  placeholder="https://github.com/you/project/pull/12"
                  value={proofUrl}
                  onChange={(e) => setProofUrl(e.target.value)}
                  type="url"
                />
              </div>

              <div>
                <label htmlFor="next" className="label">
                  Next 24-hour target <span className="text-accent">*</span>
                </label>
                <input
                  id="next"
                  className="input"
                  placeholder="One concrete deliverable for tomorrow."
                  value={nextTarget}
                  onChange={(e) => setNextTarget(e.target.value)}
                  required
                  maxLength={180}
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-4">
                  <label className="label mb-0">Any blocker?</label>
                  <button
                    type="button"
                    onClick={() => setHasBlocker((v) => !v)}
                    className={cn(
                      "relative inline-flex h-6 w-11 items-center rounded-full border transition",
                      hasBlocker ? "border-warn/40 bg-warn/20" : "border-border bg-[#1a1a1a]"
                    )}
                    aria-pressed={hasBlocker}
                    aria-label="Toggle blocker"
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full transition",
                        hasBlocker ? "translate-x-5 bg-warn" : "translate-x-1 bg-[#666]"
                      )}
                    />
                  </button>
                </div>
                {hasBlocker && (
                  <div className="mt-3">
                    <textarea
                      className="input min-h-[80px] resize-y border-warn/30 focus:border-warn focus:ring-warn/30"
                      placeholder="What's blocking you? Be specific so someone can help."
                      value={blocker}
                      onChange={(e) => setBlocker(e.target.value)}
                      maxLength={280}
                    />
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-warn/90">
                      <AlertCircle size={12} />
                      This will flag your ship in the &quot;Needs Unblocking&quot; feed.
                    </p>
                  </div>
                )}
              </div>

              {error && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-ink-muted">
                  Posting as <span className="font-mono text-accent">@{username}</span>
                </p>
                <button type="submit" disabled={loading} className="btn-primary justify-center">
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <Rocket size={16} />}
                  {loading ? "Shipping..." : `Ship Day ${String(nextDay).padStart(2, "0")}`}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Heatmap + Share */}
        <div className="space-y-6">
          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-[11px] tracking-widest text-accent">30-DAY STREAK</p>
                <h2 className="mt-1 text-lg font-semibold text-ink">Ship heatmap</h2>
              </div>
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <Calendar size={14} />
                <span className="font-mono">{logs.length}/30</span>
              </div>
            </div>

            <div className="grid grid-cols-10 gap-2">
              {Array.from({ length: 30 }, (_, i) => {
                const day = i + 1;
                const done = loggedDays.has(day);
                const isNext = !done && day === nextDay && !isComplete;
                return (
                  <div
                    key={day}
                    title={done ? `Day ${day}: shipped` : `Day ${day}: not shipped`}
                    className={cn(
                      "aspect-square rounded-md border flex items-center justify-center font-mono text-[10px] transition",
                      done
                        ? "border-accent/40 bg-accent text-[#121212] font-semibold"
                        : isNext
                          ? "border-accent/40 bg-accent/10 text-accent"
                          : "border-border bg-[#181818] text-[#555]"
                    )}
                  >
                    {day}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex items-center gap-4 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-accent" /> Shipped</span>
              <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-sm border border-accent/40 bg-accent/10" /> Next</span>
              <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-sm border border-border bg-[#181818]" /> Pending</span>
            </div>
          </div>

          <div className="card p-6">
            <div className="mb-4">
              <p className="font-mono text-[11px] tracking-widest text-accent">SHARE YOUR BUILD</p>
              <h2 className="mt-1 text-lg font-semibold text-ink">Copy an update</h2>
              <p className="mt-1 text-sm text-ink-muted">
                Share progress publicly and bring more builders into the cohort.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-[#161616] p-4">
              <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[#CFCFCF]">
                {shareText}
              </pre>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={() => copyShare("x")} className="btn-secondary">
                {copied === "x" ? <Check size={15} className="text-accent" /> : <Copy size={15} />}
                {copied === "x" ? "Copied!" : "Copy X update"}
              </button>
              <button onClick={() => copyShare("linkedin")} className="btn-secondary">
                {copied === "linkedin" ? <Check size={15} className="text-accent" /> : <Share2 size={15} />}
                {copied === "linkedin" ? "Copied!" : "Copy LinkedIn update"}
              </button>
            </div>
          </div>

          {/* Recent logs */}
          <div className="card p-6">
            <p className="font-mono text-[11px] tracking-widest text-accent">RECENT LOGS</p>
            <h2 className="mt-1 text-lg font-semibold text-ink">Your latest ships</h2>
            <div className="mt-4 space-y-3">
              {logs.length === 0 ? (
                <p className="text-sm text-ink-muted">No ships yet. Your first log will show up here.</p>
              ) : (
                [...logs]
                  .reverse()
                  .slice(0, 5)
                  .map((log) => {
                    const isEditing = editingLog?.id === log.id;
                    return (
                      <div key={log.id} className="rounded-lg border border-border bg-[#161616] px-4 py-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-accent">{dayLabel(log.day_number)}</span>
                            {log.blocker && (
                              <span className="font-mono text-[10px] text-warn">NEEDS UNBLOCK</span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => beginEdit(log)}
                              className="rounded-md p-1.5 text-ink-muted transition hover:bg-surface-hover hover:text-ink"
                              title="Edit this log"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteLog(log)}
                              disabled={deletingId === log.id}
                              className="rounded-md p-1.5 text-ink-muted transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
                              title="Delete this log"
                            >
                              {deletingId === log.id ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                <Trash2 size={13} />
                              )}
                            </button>
                          </div>
                        </div>

                        {isEditing ? (
                          <form onSubmit={saveEdit} className="mt-3 space-y-3">
                            <div>
                              <div className="mb-1 flex items-center justify-between">
                                <label className="text-xs text-ink-muted">What shipped</label>
                                <span className="font-mono text-[10px] text-ink-muted">{editSummary.length}/280</span>
                              </div>
                              <textarea
                                className="input min-h-[72px] resize-y text-sm"
                                value={editSummary}
                                onChange={(e) => setEditSummary(e.target.value.slice(0, 280))}
                                maxLength={280}
                                required
                              />
                            </div>
                            <div>
                              <label className="text-xs text-ink-muted">Next 24h target</label>
                              <input
                                className="input mt-1 text-sm"
                                value={editNext}
                                onChange={(e) => setEditNext(e.target.value)}
                                required
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <label className="text-xs text-ink-muted">Blocker?</label>
                              <button
                                type="button"
                                onClick={() => setEditHasBlocker((v) => !v)}
                                className={cn(
                                  "relative inline-flex h-6 w-11 items-center rounded-full border transition",
                                  editHasBlocker ? "border-warn/40 bg-warn/20" : "border-border bg-[#1a1a1a]"
                                )}
                                aria-pressed={editHasBlocker}
                              >
                                <span
                                  className={cn(
                                    "inline-block h-4 w-4 transform rounded-full transition",
                                    editHasBlocker ? "translate-x-5 bg-warn" : "translate-x-1 bg-[#666]"
                                  )}
                                />
                              </button>
                            </div>
                            {editHasBlocker && (
                              <textarea
                                className="input min-h-[60px] resize-y border-warn/30 text-sm focus:border-warn focus:ring-warn/30"
                                placeholder="What's blocking you?"
                                value={editBlocker}
                                onChange={(e) => setEditBlocker(e.target.value)}
                                maxLength={280}
                              />
                            )}
                            <div>
                              <label className="text-xs text-ink-muted">Proof link</label>
                              <input
                                className="input mt-1 text-sm"
                                value={editProof}
                                onChange={(e) => setEditProof(e.target.value)}
                                placeholder="https://github.com/..."
                                type="url"
                              />
                            </div>
                            {error && <p className="text-xs text-red-300">{error}</p>}
                            <div className="flex items-center gap-2">
                              <button
                                type="submit"
                                disabled={savingEdit}
                                className="btn-primary !px-3 !py-1.5 text-xs"
                              >
                                {savingEdit ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                                {savingEdit ? "Saving..." : "Save"}
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="btn-secondary !px-3 !py-1.5 text-xs"
                              >
                                <X size={13} /> Cancel
                              </button>
                            </div>
                          </form>
                        ) : (
                          <>
                            <p className="mt-2 text-sm text-[#D4D4D4] line-clamp-2">{log.shipped_summary}</p>
                            {log.blocker && (
                              <p className="mt-1.5 text-xs text-warn/90 line-clamp-2">{log.blocker}</p>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
