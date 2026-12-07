import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth-card";

export const metadata = {
  title: "Sign in — ShipLogs",
};

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; reason?: string }>;
}) {
  const { next, error, reason } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (data.user) {
    redirect(next || "/dashboard");
  }

  return (
    <div className="relative overflow-hidden">
      <div className="dot-grid absolute inset-0 opacity-40" />
      <div className="relative mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl items-center justify-center px-4 py-16">
        <AuthCard next={next} error={error} reason={reason} />
      </div>
    </div>
  );
}
