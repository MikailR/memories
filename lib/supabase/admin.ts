import { createClient } from "@supabase/supabase-js";

/**
 * Creates a Supabase client with service role key that bypasses RLS.
 * Used only for fetching shared collections by share_token (public access).
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}
