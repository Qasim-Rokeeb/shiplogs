/**
 * Resolves the Supabase URL + public key.
 *
 * Uses Supabase's publishable key (`sb_publishable_...`), which replaces the
 * legacy anon key (retired in early 2027). Only the publishable key belongs in
 * the browser — never expose `sb_secret_...` or the legacy service_role key.
 */
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local."
    );
  }

  return { url, key };
}
