"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Github, Ship, ArrowLeft } from "lucide-react";
import Link from "next/link";

export function AuthCard({
  next,
  error,
  reason,
}: {
  next?: string;
  error?: string;
  reason?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  async function signInWithGitHub() {
    setLoading(true);
    setLocalError(null);
    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent(next || "/dashboard")}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "github",
        options: {
          redirectTo,
        },
      });
      if (error) {
        setLocalError(error.message);
        setLoading(false);
      }
      // On success the browser redirects to GitHub.
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "Failed to start sign-in.");
      setLoading(false);
    }
  }

  const displayError =
    localError ||
    (reason
      ? `${reason}${error ? ` (${error})` : ""}`
      : error === "auth_callback_failed"
        ? "Sign-in failed. Please try again."
        : error === "missing_code"
          ? "Missing auth code. Please try again."
          : error === "access_denied"
            ? "GitHub authorization was cancelled."
            : null);

  return (
    <div className="w-full max-w-md">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-sm text-ink-muted transition hover:text-ink"
      >
        <ArrowLeft size={14} /> Back to home
      </Link>

      <div className="card p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <Ship size={20} />
          </div>
          <div>
            <p className="font-mono text-[11px] tracking-widest text-accent">SHIPLOGS</p>
            <h1 className="text-xl font-semibold tracking-tight text-ink">Start your 30-day build</h1>
          </div>
        </div>

        <p className="mb-6 text-sm leading-relaxed text-ink-muted">
          Sign in with GitHub to declare your project, log daily ships, and join a public cohort of
          builders shipping with Supabase.
        </p>

        {displayError && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {displayError}
          </div>
        )}

        <button
          onClick={signInWithGitHub}
          disabled={loading}
          className="btn-primary w-full justify-center !py-3"
        >
          <Github size={18} />
          {loading ? "Redirecting to GitHub..." : "Continue with GitHub"}
        </button>

        <div className="mt-6 space-y-2 border-t border-border pt-5">
          <p className="font-mono text-[11px] tracking-wider text-ink-muted">WHAT YOU GET</p>
          <ul className="space-y-1.5 text-sm text-ink-muted">
            <li><span className="text-accent mr-2">→</span>A public builder profile</li>
            <li><span className="text-accent mr-2">→</span>30-day streak heatmap</li>
            <li><span className="text-accent mr-2">→</span>Daily ship log composer</li>
            <li><span className="text-accent mr-2">→</span>Cohort visibility for your community</li>
          </ul>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-[#666]">
          No passwords. No email rate limits. Your profile is created automatically from your GitHub
          username and avatar.
        </p>
      </div>
    </div>
  );
}
