import { createClient } from '@supabase/supabase-js'

/**
 * For reading public data (products, categories) without the visitor's cookies.
 * Pages that only use this client can be cached, because nothing in them
 * depends on who is visiting. Anything that needs the signed-in user, including
 * every write, must use createClient() from ./server instead.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
  )
}
