import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SetupForm } from "@/components/setup-form";
import { DashboardComposer } from "@/components/dashboard-composer";
import type { Project, ShipLog } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard — ShipLogs",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?next=/dashboard");
  }

  // Ensure profile exists (fallback for cases where trigger didn't run).
  const meta = user.user_metadata || {};
  await supabase.from("profiles").upsert(
    {
      id: user.id,
      username:
        meta.user_name ||
        meta.preferred_username ||
        (user.email ? user.email.split("@")[0] : `builder-${user.id.slice(0, 8)}`),
      full_name: meta.full_name || meta.name || null,
      avatar_url: meta.avatar_url || null,
    },
    { onConflict: "id", ignoreDuplicates: false }
  );

  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // Treat a missing status column (older schema) as active.
  const project =
    (projects as Project[] | null)?.find((p) => p.status !== "completed") ?? null;

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8">
          <p className="font-mono text-[11px] tracking-widest text-accent">DASHBOARD / SETUP</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Declare your 30-day build</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
            One project. One public commitment. Pick something concrete you can ship in 30 days,
            then log your progress every day.
          </p>
        </div>
        <SetupForm />
      </div>
    );
  }

  const { data: logs } = await supabase
    .from("ship_logs")
    .select("*")
    .eq("project_id", project.id)
    .order("day_number", { ascending: true });

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, full_name, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <DashboardComposer
        project={project as Project}
        logs={(logs as ShipLog[]) || []}
        username={profile?.username || meta.user_name || "builder"}
      />
    </div>
  );
}
