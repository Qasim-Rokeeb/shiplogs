import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { Ship, ArrowRight } from "lucide-react";
import { SignOutButton } from "./sign-out-button";

export async function Nav() {
  let user: User | null = null;
  let username: string | null = null;

  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .maybeSingle();
      username = profile?.username ?? null;
    }
  } catch {
    // Supabase not configured yet; render public nav.
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-ink">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
              <Ship size={18} />
            </span>
            <span className="text-[15px]">
              Ship<span className="text-accent">Logs</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm text-ink-muted md:flex">
            <Link href="/#feed" className="transition hover:text-ink">Feed</Link>
            <Link href="/cohort/global-30d" className="transition hover:text-ink">Cohorts</Link>
            <Link href="/playbook" className="transition hover:text-ink">Playbook</Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-ink-muted transition hover:text-ink hover:bg-surface-hover"
              >
                <span className="font-mono text-xs text-accent">@{username || "builder"}</span>
              </Link>
              <Link href="/dashboard" className="btn-primary !py-2 !px-3.5 text-sm sm:hidden">
                Dashboard
              </Link>
              <div className="hidden sm:block">
                <SignOutButton />
              </div>
            </>
          ) : (
            <>
              <Link href="/auth" className="hidden sm:inline-flex text-sm text-ink-muted hover:text-ink transition">
                Sign in
              </Link>
              <Link href="/auth" className="btn-primary !py-2 !px-3.5">
                Start building <ArrowRight size={15} />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
