"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { SUPABASE_FEATURES, normalizeCohortSlug } from "@/lib/utils";
import type { Project } from "@/lib/types";
import { Rocket, Loader2, Save } from "lucide-react";

export function SetupForm({ project }: { project?: Project }) {
  const router = useRouter();
  const isEditing = Boolean(project);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState(project?.title ?? "");
  const [tagline, setTagline] = useState(project?.tagline ?? "");
  const [cohortSlug, setCohortSlug] = useState(project?.cohort_slug ?? "global-30d");
  const [features, setFeatures] = useState<string[]>(
    project?.supabase_features ?? ["Auth", "Database"]
  );
  const [repoUrl, setRepoUrl] = useState(project?.repo_url ?? "");
  const [liveUrl, setLiveUrl] = useState(project?.live_url ?? "");

  function toggleFeature(feature: string) {
    setFeatures((prev) =>
      prev.includes(feature) ? prev.filter((f) => f !== feature) : [...prev, feature]
    );
  }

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

      const payload = {
        title: title.trim(),
        tagline: tagline.trim(),
        cohort_slug: normalizeCohortSlug(cohortSlug),
        supabase_features: features,
        repo_url: repoUrl.trim() || null,
        live_url: liveUrl.trim() || null,
      };

      const { error: saveError } = isEditing
        ? await supabase.from("projects").update(payload).eq("id", project!.id)
        : await supabase.from("projects").insert({
            ...payload,
            user_id: user.id,
            start_date: new Date().toISOString().slice(0, 10),
          });

      if (saveError) {
        setError(saveError.message);
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 sm:p-8">
      <div className="space-y-6">
        <div>
          <label htmlFor="title" className="label">
            Project title <span className="text-accent">*</span>
          </label>
          <input
            id="title"
            className="input"
            placeholder="e.g. CampusQueue"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={80}
          />
          <p className="mt-1.5 text-xs text-ink-muted">The name of the thing you&apos;re shipping.</p>
        </div>

        <div>
          <label htmlFor="tagline" className="label">
            One-sentence goal <span className="text-accent">*</span>
          </label>
          <input
            id="tagline"
            className="input"
            placeholder="A real-time queue system for campus clinics, built with Supabase Realtime."
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            required
            maxLength={140}
          />
          <p className="mt-1.5 text-xs text-ink-muted">
            What will be real in 30 days? Be concrete. <span className="font-mono text-ink-dim">{tagline.length}/140</span>
          </p>
        </div>

        <div>
          <label className="label">Target Supabase stack</label>
          <div className="flex flex-wrap gap-2">
            {SUPABASE_FEATURES.map((feature) => {
              const active = features.includes(feature);
              return (
                <button
                  type="button"
                  key={feature}
                  onClick={() => toggleFeature(feature)}
                  className={
                    active
                      ? "inline-flex items-center rounded-lg border border-accent/40 bg-accent-muted px-3 py-2 font-mono text-xs text-accent transition"
                      : "inline-flex items-center rounded-lg border border-border bg-[#161616] px-3 py-2 font-mono text-xs text-ink-muted transition hover:border-[#444] hover:text-ink"
                  }
                >
                  {feature}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs text-ink-muted">Pick the Supabase features you plan to use.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="repoUrl" className="label">GitHub repo URL</label>
            <input
              id="repoUrl"
              className="input"
              placeholder="https://github.com/you/project"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              type="url"
            />
          </div>
          <div>
            <label htmlFor="liveUrl" className="label">Live demo URL</label>
            <input
              id="liveUrl"
              className="input"
              placeholder="https://your-app.vercel.app"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              type="url"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cohort" className="label">Cohort tag</label>
          <input
            id="cohort"
            className="input font-mono"
            placeholder="global-30d"
            value={cohortSlug}
            onChange={(e) => setCohortSlug(e.target.value)}
            maxLength={40}
          />
          <p className="mt-1.5 text-xs text-ink-muted">
            Join an existing cohort or create your own. Examples:{" "}
            <span className="font-mono text-ink-dim">futa-builders-s1</span>,{" "}
            <span className="font-mono text-ink-dim">supabase-30d</span>,{" "}
            <span className="font-mono text-ink-dim">solo</span>.
            {" "}Saved as <span className="font-mono text-accent">{normalizeCohortSlug(cohortSlug) || "global-30d"}</span>.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-muted">
            <span className="font-mono text-accent">Single-project lock:</span> one active 30-day build per builder.
          </p>
          <div className="flex items-center gap-3">
            {isEditing && (
              <Link href="/dashboard" className="btn-secondary justify-center">
                Cancel
              </Link>
            )}
            <button type="submit" disabled={loading} className="btn-primary justify-center sm:w-auto">
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : isEditing ? (
                <Save size={16} />
              ) : (
                <Rocket size={16} />
              )}
              {loading
                ? isEditing
                  ? "Saving..."
                  : "Creating project..."
                : isEditing
                  ? "Save changes"
                  : "Lock in & start Day 1"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
