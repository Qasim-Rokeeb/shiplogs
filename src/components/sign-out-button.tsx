"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <button
      onClick={handleSignOut}
      className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-ink-muted transition hover:bg-surface-hover hover:text-ink"
      title="Sign out"
    >
      <LogOut size={15} />
      <span className="hidden lg:inline">Sign out</span>
    </button>
  );
}
