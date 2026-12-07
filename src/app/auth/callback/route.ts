import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  // Supabase/GitHub can return errors directly (denied consent, bad redirect, etc.)
  const providerError = searchParams.get("error");
  const providerDescription = searchParams.get("error_description") || searchParams.get("error_code");

  if (providerError) {
    console.error("[auth/callback] provider error:", providerError, providerDescription);
    return NextResponse.redirect(
      `${origin}/auth?error=${encodeURIComponent(providerError)}&reason=${encodeURIComponent(
        providerDescription || "The provider rejected the sign-in."
      )}`
    );
  }

  if (!code) {
    console.error("[auth/callback] missing code");
    return NextResponse.redirect(`${origin}/auth?error=missing_code`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("[auth/callback] exchange failed:", error.message, "status:", error.status);
    return NextResponse.redirect(
      `${origin}/auth?error=auth_callback_failed&reason=${encodeURIComponent(error.message)}`
    );
  }

  // Fallback profile upsert (the DB trigger also handles this).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const meta = user.user_metadata || {};
    const username =
      meta.user_name ||
      meta.preferred_username ||
      (user.email ? user.email.split("@")[0] : `builder-${user.id.slice(0, 8)}`);

    await supabase.from("profiles").upsert(
      {
        id: user.id,
        username,
        full_name: meta.full_name || meta.name || null,
        avatar_url: meta.avatar_url || null,
      },
      { onConflict: "id" }
    );
  }

  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocal = process.env.NODE_ENV === "development";
  if (isLocal) {
    return NextResponse.redirect(`${origin}${next}`);
  } else if (forwardedHost) {
    return NextResponse.redirect(`https://${forwardedHost}${next}`);
  }
  return NextResponse.redirect(`${origin}${next}`);
}
