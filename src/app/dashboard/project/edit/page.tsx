import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SetupForm } from "@/components/setup-form";
import type { Project } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Edit Project — ShipLogs",
};

export default async function EditProjectPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?next=/dashboard/project/edit");
  }

  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const project =
    (projects as Project[] | null)?.find((p) => p.status !== "completed") ?? null;

  if (!project) {
    redirect("/dashboard/setup");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/dashboard"
        className="mb-6 inline-flex items-center gap-2 text-sm text-ink-muted transition hover:text-ink"
      >
        <ArrowLeft size={14} /> Back to dashboard
      </Link>

      <div className="mb-8">
        <p className="font-mono text-[11px] tracking-widest text-accent">PROJECT SETTINGS</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Edit your project</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
          Fix a typo, update your goal, or add repo/live links. Your cohort tag decides which
          leaderboard you appear on.
        </p>
      </div>

      <SetupForm project={project} />
    </div>
  );
}
