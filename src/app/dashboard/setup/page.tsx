import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SetupForm } from "@/components/setup-form";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Declare Your Project — ShipLogs",
};

export default async function SetupPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?next=/dashboard/setup");
  }

  const { data: projects } = await supabase
    .from("projects")
    .select("id, status")
    .eq("user_id", user.id);

  const hasActive = (projects || []).some(
    (p: { status?: string }) => p.status !== "completed"
  );

  if (hasActive) {
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <p className="font-mono text-[11px] tracking-widest text-accent">BUILDER ONBOARDING</p>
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
