/**
 * Resolves the Supabase URL + public key.
 *
 * Supabase is retiring legacy anon keys in early 2027 in favour of
 * `sb_publishable_...` keys. We prefer the new publishable key and fall
 * back to the legacy anon key so existing setups keep working.
 *
 * Only the publishable key belongs in the browser. Never expose
 * `sb_secret_...` (or the legacy service_role key) to the client.
 */
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) in .env.local."
    );
  }

  return { url, key };
}
